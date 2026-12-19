import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseInline, parseMarkdown } from '../src/lib/agent-chat/markdown.ts';
import { readAgentStream } from '../src/lib/agent-chat/stream.ts';

const bodyOf = (...chunks) =>
  new ReadableStream({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(typeof chunk === 'string' ? new TextEncoder().encode(chunk) : chunk);
      }
      controller.close();
    },
  });

const collect = async (stream) => {
  const events = [];
  for await (const event of stream) events.push(event);
  return events;
};

const sse = (part) => `data: ${JSON.stringify(part)}\n\n`;

test('stream: keeps text and tool calls, and drops the reasoning', async () => {
  const events = await collect(
    readAgentStream(
      bodyOf(
        sse({ type: 'start' }),
        sse({ type: 'reasoning-delta', id: 'r', delta: 'secret' }),
        sse({ type: 'tool-input-available', toolName: 'list_repos', input: {} }),
        sse({ type: 'text-start', id: '1' }),
        sse({ type: 'text-delta', id: '1', delta: 'Hola' }),
        sse({ type: 'finish' }),
        'data: [DONE]\n\n',
      ),
    ),
  );
  assert.deepEqual(events, [
    { type: 'tool', name: 'list_repos' },
    { type: 'text-start' },
    { type: 'text', delta: 'Hola' },
    { type: 'finish' },
  ]);
});

test('stream: reassembles events split anywhere, even inside a multibyte character', async () => {
  const bytes = new TextEncoder().encode(sse({ type: 'text-delta', id: '1', delta: 'producción ✓' }));
  for (let cut = 1; cut < bytes.length; cut++) {
    const events = await collect(readAgentStream(bodyOf(bytes.slice(0, cut), bytes.slice(cut))));
    assert.deepEqual(events, [{ type: 'text', delta: 'producción ✓' }], `cut at byte ${cut}`);
  }
});

test('stream: reports an error sent in the middle of the answer', async () => {
  const events = await collect(readAgentStream(bodyOf(sse({ type: 'error', errorText: 'x' }))));
  assert.deepEqual(events, [{ type: 'error' }]);
});

test('markdown: parses the subset the agent answers with', () => {
  const blocks = parseMarkdown('## Stack\nUsa **Next.js** y `zod`.\n\n- uno\n- dos\n\n1. a\n2. b\n\n```ts\nconst a = 1;\n```');
  assert.deepEqual(blocks.map((b) => b.type), ['heading', 'paragraph', 'list', 'list', 'code']);
  assert.deepEqual(blocks[1].children, [
    { type: 'text', text: 'Usa ' },
    { type: 'strong', children: [{ type: 'text', text: 'Next.js' }] },
    { type: 'text', text: ' y ' },
    { type: 'code', text: 'zod' },
    { type: 'text', text: '.' },
  ]);
  assert.equal(blocks[2].items.length, 2);
  assert.equal(blocks[3].ordered, true);
  assert.equal(blocks[4].text, 'const a = 1;');
});

test('markdown: parses tables', () => {
  const [table] = parseMarkdown('| Repo | Stack |\n| --- | --- |\n| a | TS |\n| b | Go |');
  assert.equal(table.type, 'table');
  assert.equal(table.header.length, 2);
  assert.equal(table.rows.length, 2);
});

test('markdown: only links to web addresses', () => {
  const href = (source) => parseInline(source).find((n) => n.type === 'link')?.href;
  assert.equal(href('[repo](https://github.com/atarico/vidriera)'), 'https://github.com/atarico/vidriera');
  assert.equal(href('mirá https://multi-turnos.vercel.app.'), 'https://multi-turnos.vercel.app');
  for (const bad of ['[x](javascript:alert(1))', '[x](data:text/html,hi)', '[x](/admin)']) {
    assert.equal(href(bad), undefined, bad);
  }
});

test('markdown: a link never ends up inside another link', () => {
  assert.deepEqual(parseInline('[https://a.example](https://b.example)'), [
    { type: 'link', href: 'https://b.example/', children: [{ type: 'text', text: 'https://a.example' }] },
  ]);
});

test('markdown: keeps the parentheses of a link target', () => {
  const [link] = parseInline('[wiki](https://en.wikipedia.org/wiki/Go_(game))');
  assert.equal(link.href, 'https://en.wikipedia.org/wiki/Go_(game)');
});

test('markdown: a heading keeps its inner spaces and can be empty', () => {
  assert.deepEqual(parseMarkdown('## Usa `a  b`')[0].children, [
    { type: 'text', text: 'Usa ' },
    { type: 'code', text: 'a  b' },
  ]);
  assert.deepEqual(parseMarkdown('## ##')[0].children, []);
});

test('markdown: a heading drops its closing hashes', () => {
  assert.deepEqual(parseMarkdown('## Stack ##')[0].children, [{ type: 'text', text: 'Stack' }]);
  assert.deepEqual(parseMarkdown('## C#')[0].children, [{ type: 'text', text: 'C#' }]);
});

// The answer is parsed again on every painted frame, so no input may take more than
// linear time. Quadratic patterns need seconds for these.
test('markdown: long hostile input stays fast', () => {
  const size = 50_000;
  for (const [name, input] of Object.entries({
    'heading with trailing spaces': `# a${' '.repeat(size)}x`,
    'heading with trailing hashes': `# a${' #'.repeat(size / 2)}x`,
    'heading broken by a lone CR': `# a${' '.repeat(size)}x\ry`,
    'heading broken by U+2028': `#${' '.repeat(size)}x\u2028y`,
    'list item broken by a lone CR': `-${' '.repeat(size)}x\ry`,
    'open brackets': '['.repeat(size),
    'open link targets': '[a]('.repeat(size / 4),
    'table divider': `a|b\n${'-'.repeat(size)}x`,
    'spaced table divider': `a|b\n|${' '.repeat(size)}x`,
    'lone asterisks': '* a'.repeat(size / 3),
    'unclosed strong': `**${'a *'.repeat(size / 3)}`,
    backticks: '`'.repeat(size),
    'rule with spaces': `-${' '.repeat(size)}x`,
    'dotted url': `https://${'.'.repeat(size)}`,
  })) {
    const start = performance.now();
    parseMarkdown(input);
    const elapsed = performance.now() - start;
    assert.ok(elapsed < 400, `${name}: ${Math.round(elapsed)} ms`);
  }
});

test('markdown: HTML stays as literal text', () => {
  assert.deepEqual(parseMarkdown('<img src=x onerror=alert(1)>'), [
    { type: 'paragraph', children: [{ type: 'text', text: '<img src=x onerror=alert(1)>' }] },
  ]);
});

test('markdown: an unclosed code fence does not swallow the parser', () => {
  assert.deepEqual(parseMarkdown('hola\n```\ncódigo a medias'), [
    { type: 'paragraph', children: [{ type: 'text', text: 'hola' }] },
    { type: 'code', text: 'código a medias' },
  ]);
});
