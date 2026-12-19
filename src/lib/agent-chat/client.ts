import { parseMarkdown, type Block, type Inline } from './markdown';
import { readAgentStream } from './stream';

/** Textos que el componente pasa por `data-messages`. */
export interface AgentChatMessages {
  you: string;
  agent: string;
  thinking: string;
  answerReady: string;
  error: string;
  rateLimited: string;
  demo: string;
}

export interface AgentChatElements {
  root: HTMLElement;
  log: HTMLElement;
  form: HTMLFormElement;
  input: HTMLInputElement;
  send: HTMLButtonElement;
  stop: HTMLButtonElement;
  status: HTMLElement;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  parts: { type: 'text'; text: string }[];
}

class AgentError extends Error {
  constructor(readonly kind: 'error' | 'rateLimited') {
    super(kind);
  }
}

// El endpoint acepta 40 mensajes; con los últimos 12 alcanza para el hilo y cada
// pregunta le cuesta menos tokens.
const MAX_HISTORY = 12;
// Un poco más que el máximo de la función del agente (60 s).
const TIMEOUT_MS = 70_000;

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

/* ── Markdown → DOM: solo createElement y textContent, nunca innerHTML ── */
const inline = (nodes: Inline[]): Node[] =>
  nodes.map((node) => {
    if (node.type === 'text') return document.createTextNode(node.text);
    if (node.type === 'code') return el('code', undefined, node.text);
    const target = node.type === 'link' ? el('a') : el(node.type);
    if (node.type === 'link') {
      target.setAttribute('href', node.href);
      target.setAttribute('target', '_blank');
      target.setAttribute('rel', 'noopener noreferrer');
    }
    target.append(...inline(node.children));
    return target;
  });

const withInline = (tag: keyof HTMLElementTagNameMap, nodes: Inline[]) => {
  const node = el(tag);
  node.append(...inline(nodes));
  return node;
};

const block = (item: Block): Node => {
  switch (item.type) {
    case 'paragraph':
      return withInline('p', item.children);
    case 'heading': {
      const node = withInline('p', item.children);
      node.className = 'answer-heading';
      return node;
    }
    case 'list': {
      const list = el(item.ordered ? 'ol' : 'ul');
      if (item.ordered) list.setAttribute('start', String(item.start));
      list.append(...item.items.map((children) => withInline('li', children)));
      return list;
    }
    case 'table': {
      const table = el('table');
      const head = el('tr');
      head.append(...item.header.map((cell) => withInline('th', cell)));
      const rows = item.rows.map((cells) => {
        const row = el('tr');
        row.append(...cells.map((cell) => withInline('td', cell)));
        return row;
      });
      table.append(head, ...rows);
      const scroller = el('div', 'answer-table');
      scroller.append(table);
      return scroller;
    }
    case 'code': {
      const pre = el('pre');
      pre.append(el('code', undefined, item.text));
      return pre;
    }
  }
};

export function createAgentChat(elements: AgentChatElements, messages: AgentChatMessages) {
  const { root, log, form, input, send, stop, status } = elements;
  const endpoint = root.dataset.endpoint!;
  const demoUrl = root.dataset.demo!;
  const history: ChatMessage[] = [];
  let current: AbortController | null = null;

  const setBusy = (busy: boolean) => {
    root.toggleAttribute('data-busy', busy);
    send.hidden = busy;
    stop.hidden = !busy;
    root.querySelectorAll<HTMLButtonElement>('[data-question]').forEach((b) => (b.disabled = busy));
  };

  // Sigue la respuesta solo si el visitante ya estaba abajo: si subió a releer, no lo mueve.
  const follow = (update: () => void) => {
    const pinned = log.scrollHeight - log.scrollTop - log.clientHeight < 48;
    update();
    if (pinned) log.scrollTop = log.scrollHeight;
  };

  const addMessage = (role: 'user' | 'assistant') => {
    const item = el('div', `msg msg--${role}`);
    item.append(el('p', 'msg-author', role === 'user' ? messages.you : messages.agent));
    log.hidden = false;
    log.append(item);
    log.scrollTop = log.scrollHeight;
    return item;
  };

  const showError = (item: HTMLElement, kind: 'error' | 'rateLimited') => {
    const box = el('p', 'msg-error', `${messages[kind]} `);
    const link = el('a', undefined, messages.demo);
    link.href = demoUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    box.append(link);
    follow(() => item.append(box));
    status.textContent = messages[kind];
  };

  const ask = async (question: string) => {
    const text = question.trim();
    if (!text || current) return;

    const controller = new AbortController();
    current = controller;
    const timeout = setTimeout(() => controller.abort('timeout'), TIMEOUT_MS);
    setBusy(true);
    status.textContent = '';
    input.value = '';

    addMessage('user').append(el('p', 'msg-text', text));
    const item = addMessage('assistant');
    const tools = el('ul', 'msg-tools');
    const thinking = el('p', 'msg-thinking', messages.thinking);
    const body = el('div', 'msg-text answer');
    item.append(tools, thinking, body);

    const request: ChatMessage[] = [
      ...history.slice(-MAX_HISTORY),
      { role: 'user', parts: [{ type: 'text', text }] },
    ];
    let answer = '';
    let frame = 0;
    const paint = () => {
      frame = 0;
      follow(() => body.replaceChildren(...parseMarkdown(answer).map(block)));
    };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: request }),
        signal: controller.signal,
        // Sin cookies ni credenciales: el endpoint es público y limita por IP.
        credentials: 'omit',
        referrerPolicy: 'strict-origin',
      });
      if (response.status === 429) throw new AgentError('rateLimited');
      if (!response.ok || !response.body) throw new AgentError('error');

      let finished = false;
      for await (const event of readAgentStream(response.body)) {
        if (event.type === 'error') throw new AgentError('error');
        if (event.type === 'finish') finished = true;
        if (event.type === 'tool') follow(() => tools.append(el('li', undefined, event.name)));
        if (event.type === 'text-start' && answer) answer += '\n\n';
        if (event.type === 'text') {
          thinking.remove();
          answer += event.delta;
          frame ||= requestAnimationFrame(paint);
        }
      }
      if (!finished || !answer.trim()) throw new AgentError('error');

      cancelAnimationFrame(frame);
      paint();
      history.push(request.at(-1)!, { role: 'assistant', parts: [{ type: 'text', text: answer }] });
      // El log no es una región viva: anunciar cada fragmento sería ruido. Se avisa una
      // vez, con la respuesta completa.
      status.textContent = `${messages.answerReady} ${body.textContent ?? ''}`;
    } catch (error) {
      cancelAnimationFrame(frame);
      if (answer) paint();
      const stoppedByVisitor = controller.signal.aborted && controller.signal.reason !== 'timeout';
      if (!stoppedByVisitor) {
        showError(item, error instanceof AgentError ? error.kind : 'error');
        input.value = text; // para reintentar sin volver a escribir
      } else if (!answer) {
        item.remove();
        input.value = text;
      }
    } finally {
      clearTimeout(timeout);
      thinking.remove();
      current = null;
      setBusy(false);
      // Mouse y teclado siguen donde estaban salvo que el botón usado haya desaparecido.
      if (document.activeElement === document.body || document.activeElement === stop) {
        input.focus({ preventScroll: true });
      }
    }
  };

  stop.addEventListener('click', () => current?.abort('stopped'));

  return { ask, form };
}
