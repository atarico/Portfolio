/**
 * Markdown mínimo para las respuestas del agente: párrafos, títulos, listas, tablas,
 * código, negrita, itálica y links. Devuelve datos, no HTML: el texto del modelo puede
 * venir de un README ajeno, así que nunca se interpreta como markup.
 */
export type Inline =
  | { type: 'text'; text: string }
  | { type: 'code'; text: string }
  | { type: 'strong' | 'em'; children: Inline[] }
  | { type: 'link'; href: string; children: Inline[] };

export type Block =
  | { type: 'paragraph' | 'heading'; children: Inline[] }
  | { type: 'list'; ordered: boolean; start: number; items: Inline[][] }
  | { type: 'table'; header: Inline[][]; rows: Inline[][][] }
  | { type: 'code'; text: string };

const INLINE =
  /`([^`]+)`|\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|(https?:\/\/[^\s<>()]+[^\s<>().,;:!?'"*])|(?<![\w*])\*([^*\s](?:[^*]*[^*\s])?)\*(?![\w*])/;

/** Solo destinos web: descarta `javascript:`, `data:` y rutas relativas. */
const safeHref = (value: string): string | null => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
};

export const parseInline = (source: string): Inline[] => {
  const nodes: Inline[] = [];
  let rest = source;

  while (rest) {
    const match = INLINE.exec(rest);
    if (!match) {
      nodes.push({ type: 'text', text: rest });
      break;
    }
    if (match.index > 0) nodes.push({ type: 'text', text: rest.slice(0, match.index) });

    const [whole, code, strong, label, target, bare, em] = match;
    if (code !== undefined) {
      nodes.push({ type: 'code', text: code });
    } else if (strong !== undefined) {
      nodes.push({ type: 'strong', children: parseInline(strong) });
    } else if (em !== undefined) {
      nodes.push({ type: 'em', children: parseInline(em) });
    } else if (bare !== undefined) {
      nodes.push({ type: 'link', href: bare, children: [{ type: 'text', text: bare }] });
    } else {
      const href = safeHref(target!);
      const children = parseInline(label!);
      if (href) nodes.push({ type: 'link', href, children });
      else nodes.push(...children);
    }
    rest = rest.slice(match.index + whole.length);
  }

  return nodes;
};

const LIST_ITEM = /^\s*(?:[-*+]|(\d+)[.)])\s+(.*)$/;
const HEADING = /^#{1,6}\s+(.*?)\s*#*$/;
const TABLE_DIVIDER = /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)*\|?\s*$/;

const cells = (line: string) =>
  line.trim().replace(/^\||\|$/g, '').split('|').map((cell) => parseInline(cell.trim()));

export const parseMarkdown = (source: string): Block[] => {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  let paragraph: string[] = [];

  const flush = () => {
    if (paragraph.length) blocks.push({ type: 'paragraph', children: parseInline(paragraph.join(' ')) });
    paragraph = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;

    if (/^\s*```/.test(line)) {
      flush();
      const code: string[] = [];
      // Sin cierre todavía (la respuesta se está escribiendo): toma lo que haya.
      while (++i < lines.length && !/^\s*```/.test(lines[i]!)) code.push(lines[i]!);
      blocks.push({ type: 'code', text: code.join('\n') });
      continue;
    }

    if (line.includes('|') && TABLE_DIVIDER.test(lines[i + 1] ?? '')) {
      flush();
      const header = cells(line);
      const rows: Inline[][][] = [];
      i++;
      while (lines[i + 1]?.includes('|')) rows.push(cells(lines[++i]!));
      blocks.push({ type: 'table', header, rows });
      continue;
    }

    const item = LIST_ITEM.exec(line);
    if (item) {
      flush();
      const ordered = item[1] !== undefined;
      const previous = blocks.at(-1);
      const content = parseInline(item[2]!);
      if (previous?.type === 'list' && previous.ordered === ordered) previous.items.push(content);
      else blocks.push({ type: 'list', ordered, start: ordered ? Number(item[1]) : 1, items: [content] });
      continue;
    }

    const heading = HEADING.exec(line);
    if (heading) {
      flush();
      blocks.push({ type: 'heading', children: parseInline(heading[1]!) });
      continue;
    }

    if (!line.trim() || /^\s*([-*_])\s*(?:\1\s*){2,}$/.test(line)) {
      flush();
      continue;
    }

    paragraph.push(line.trim());
  }

  flush();
  return blocks;
};
