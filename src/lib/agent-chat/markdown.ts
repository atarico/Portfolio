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

// La respuesta se vuelve a interpretar en cada frame mientras se escribe: ningún patrón
// puede costar más que tiempo lineal, ni con una entrada hostil.
const INLINE =
  /`([^`]+)`|\*\*(.+?)\*\*|\[([^[\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)|(https?:\/\/[^\s<>()]+[^\s<>().,;:!?'"*])|(?<![\w*])\*([^*\s](?:[^*]*[^*\s])?)\*(?![\w*])/;

/** Solo destinos web: descarta `javascript:`, `data:` y rutas relativas. */
const safeHref = (value: string): string | null => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
};

/** El texto de un link no puede contener otro link: se queda solo con su texto. */
const withoutLinks = (nodes: Inline[]): Inline[] =>
  nodes.flatMap((node) => {
    if (node.type === 'link') return withoutLinks(node.children);
    return 'children' in node ? [{ ...node, children: withoutLinks(node.children) }] : [node];
  });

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
      const children = withoutLinks(parseInline(label!));
      if (href) nodes.push({ type: 'link', href, children });
      else nodes.push(...children);
    }
    rest = rest.slice(match.index + whole.length);
  }

  return nodes;
};

const LIST_ITEM = /^\s*(?:[-*+]|(\d+)[.)])\s+(.*)$/;
const HEADING = /^#{1,6}\s+(.*)$/;
const DIVIDER_CELL = /^:?-{3,}:?$/;

const splitRow = (line: string) =>
  line.trim().replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim());

const cells = (line: string) => splitRow(line).map(parseInline);

const isTableDivider = (line = '') => splitRow(line).every((cell) => DIVIDER_CELL.test(cell));

/** Los `#` de cierre son sintaxis solo si los separa un espacio: "C#" queda igual. */
const headingText = (text: string) => {
  const trimmed = text.trim();
  let end = trimmed.length;
  while (trimmed[end - 1] === '#') end--;
  return end === 0 || /\s/.test(trimmed[end - 1]!) ? trimmed.slice(0, end).trimEnd() : trimmed;
};

export const parseMarkdown = (source: string): Block[] => {
  // Todos los fines de línea que `.` no cruza: uno suelto en medio de una línea haría
  // retroceder a los patrones de abajo por cada espacio.
  const lines = source.split(/\r\n|[\n\r\u2028\u2029]/);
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

    if (line.includes('|') && isTableDivider(lines[i + 1])) {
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
      blocks.push({ type: 'heading', children: parseInline(headingText(heading[1]!)) });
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
