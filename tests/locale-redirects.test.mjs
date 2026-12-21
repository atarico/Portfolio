import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { routes } from '../src/i18n/routes.ts';

// vercel.json cannot import the route map, so this suite is what keeps them in step.
// The matcher follows Vercel's documented semantics: every `has` condition must match,
// no `missing` condition may match, and values are anchored regular expressions.
const { redirects } = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));

// Vercel's docs do not say whether a value has to match the whole header, so every rule is
// tried both ways: the result cannot depend on it.
let wholeValue = true;

const matches = ({ type, key, value }, { headers = {}, cookies = {} }) => {
  const actual = type === 'cookie' ? cookies[key] : headers[key];
  if (actual === undefined) return false;
  return value === undefined || new RegExp(wholeValue ? `^(?:${value})$` : value).test(actual);
};

// `source` matches the exact path: `/privacidad` does not match `/privacidad/`. The only
// path-to-regexp syntax used in vercel.json is `:param` and the optional slash `{/}?`.
const sourcePattern = (source) =>
  new RegExp(`^${source.replace('{/}?', '/?').replace(/:\w+/g, '([^/]+?)')}$`);

const redirectFor = (path, request) => {
  wholeValue = true;
  const strict = resolve(path, request);
  wholeValue = false;
  assert.equal(resolve(path, request), strict, `${path} depends on how header values match`);
  return strict;
};

const resolve = (path, request) => {
  for (const { source, has = [], missing = [], destination, permanent } of redirects) {
    const params = source.match(/:\w+/g) ?? [];
    const found = sourcePattern(source).exec(path);
    if (!found) continue;
    if (!has.every((c) => matches(c, request)) || missing.some((c) => matches(c, request))) continue;
    assert.equal(permanent, false, 'a language redirect must never be cached as permanent');
    return params.reduce((to, param, i) => to.replace(param, found[i + 1]), destination);
  }
  return null;
};

const ENGLISH = { 'accept-language': 'en-US,en;q=0.9,es;q=0.8' };
const SPANISH = { 'accept-language': 'es-AR,es;q=0.9,en;q=0.8' };

const withoutSlash = (path) => path.replace(/(?<=.)\/$/, '');

for (const [key, { es, en }] of Object.entries(routes)) {
  test(`${key}: follows the browser language on the first visit`, () => {
    assert.equal(redirectFor(es, { headers: ENGLISH }), en);
    assert.equal(redirectFor(es, { headers: { 'accept-language': 'pt-BR,pt;q=0.9' } }), en);
    assert.equal(redirectFor(es, { headers: SPANISH }), null);
  });

  test(`${key}: follows the browser language with and without the trailing slash`, () => {
    assert.equal(redirectFor(withoutSlash(es), { headers: ENGLISH }), en);
    assert.equal(redirectFor(withoutSlash(es), { headers: SPANISH, cookies: { lang: 'en' } }), en);
  });

  test(`${key}: the language chosen in the selector wins over the browser`, () => {
    assert.equal(redirectFor(es, { headers: SPANISH, cookies: { lang: 'en' } }), en);
    assert.equal(redirectFor(es, { headers: ENGLISH, cookies: { lang: 'es' } }), null);
  });

  test(`${key}: an explicit English URL is never redirected`, () => {
    assert.equal(redirectFor(en, { headers: SPANISH, cookies: { lang: 'es' } }), null);
  });

  test(`${key}: the selector works without cookies or JavaScript`, () => {
    const referer = `https://portfolio-atarico.vercel.app${en}`;
    assert.equal(redirectFor(es, { headers: { ...ENGLISH, referer } }), null);
  });

  test(`${key}: crawlers and link previews get the URL they asked for`, () => {
    assert.equal(redirectFor(es, { headers: {} }), null);
    // `*` means any language is fine, so the default one is served.
    assert.equal(redirectFor(es, { headers: { 'accept-language': '*' } }), null);
    for (const agent of ['Mozilla/5.0 (compatible; bingbot/2.0)', 'LinkedInBot/1.0', 'WhatsApp/2.23', 'facebookexternalhit/1.1']) {
      assert.equal(redirectFor(es, { headers: { ...ENGLISH, 'user-agent': agent } }), null, agent);
    }
  });
}
