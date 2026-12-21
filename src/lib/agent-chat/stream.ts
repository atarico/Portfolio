/** Lo único que el chat necesita del protocolo de UI messages del AI SDK. */
export type AgentEvent =
  | { type: 'text-start' }
  | { type: 'text'; delta: string }
  | { type: 'tool'; name: string }
  | { type: 'error' }
  | { type: 'finish' };

const toEvent = (data: string): AgentEvent | null => {
  let part: { type?: unknown; delta?: unknown; toolName?: unknown };
  try {
    part = JSON.parse(data);
  } catch {
    return null; // `[DONE]` y cualquier línea que no sea JSON
  }

  switch (part?.type) {
    case 'text-start':
      return { type: 'text-start' };
    case 'text-delta':
      return typeof part.delta === 'string' ? { type: 'text', delta: part.delta } : null;
    case 'tool-input-available':
      return typeof part.toolName === 'string' ? { type: 'tool', name: part.toolName } : null;
    case 'error':
    case 'abort':
      return { type: 'error' };
    case 'finish':
      return { type: 'finish' };
    default:
      // El razonamiento del modelo, los resultados de las herramientas y los marcadores
      // de paso no se muestran.
      return null;
  }
};

/**
 * Lee la respuesta del agente (server-sent events) y emite solo los eventos que se
 * muestran. Un evento puede llegar partido en varios chunks, incluso en medio de un
 * caracter multibyte: por eso el decoder va en modo stream y el resto queda en buffer.
 */
export async function* readAgentStream(body: ReadableStream<Uint8Array>): AsyncGenerator<AgentEvent> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });

      const lines = buffer.split(/\r?\n/);
      buffer = done ? '' : (lines.pop() ?? '');

      for (const line of lines) {
        if (!line.startsWith('data:')) continue;
        const event = toEvent(line.slice(5).trim());
        if (event) yield event;
      }

      if (done) return;
    }
  } finally {
    // Si el visitante corta la respuesta, esto también cierra la conexión.
    await reader.cancel().catch(() => {});
  }
}
