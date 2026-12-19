import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mock, test } from 'node:test';

import { FALLBACK_STARS, loadStars } from '../src/lib/github-stars.ts';

mock.method(console, 'warn', () => {});

const HOUR = 60 * 60 * 1000;
const freshCache = () => join(mkdtempSync(join(tmpdir(), 'stars-')), 'nested', 'stars.json');
const api = (repos, status = 200) => mock.fn(async () => Response.json(repos, { status }));
const repo = (name, stargazers_count) => ({ name, stargazers_count });

test('stars: reads the counts from the API and keeps the fallback for a missing repo', async () => {
  const stars = await loadStars({
    fetchImpl: api([repo('gh-wrapped', 8), repo('dock-glass', 11), repo('another', 99)]),
    cacheFile: freshCache(),
  });
  assert.equal(stars['gh-wrapped'], 8);
  assert.equal(stars['dock-glass'], 11);
  assert.equal(stars['UTN-programacion3'], FALLBACK_STARS['UTN-programacion3']);
  assert.equal('another' in stars, false);
});

test('stars: reuses the cache for an hour and then asks again', async () => {
  const cacheFile = freshCache();
  const fetchImpl = api([repo('gh-wrapped', 8)]);
  await loadStars({ fetchImpl, cacheFile, now: 0 });
  await loadStars({ fetchImpl, cacheFile, now: HOUR - 1 });
  assert.equal(fetchImpl.mock.callCount(), 1);
  await loadStars({ fetchImpl, cacheFile, now: HOUR });
  assert.equal(fetchImpl.mock.callCount(), 2);
});

test('stars: an old cache beats the fallback when the API fails', async () => {
  const cacheFile = freshCache();
  await loadStars({ fetchImpl: api([repo('gh-wrapped', 8)]), cacheFile, now: 0 });
  const stars = await loadStars({ fetchImpl: api({}, 403), cacheFile, now: 9 * HOUR });
  assert.equal(stars['gh-wrapped'], 8);
});

test('stars: fresh counts survive a cache that cannot be written', async () => {
  const file = join(mkdtempSync(join(tmpdir(), 'stars-')), 'file');
  writeFileSync(file, '');
  const stars = await loadStars({ fetchImpl: api([repo('gh-wrapped', 8)]), cacheFile: join(file, 'stars.json') });
  assert.equal(stars['gh-wrapped'], 8);
});

test('stars: never breaks the build', async () => {
  const broken = join(mkdtempSync(join(tmpdir(), 'stars-')), 'stars.json');
  writeFileSync(broken, 'not json');
  const offline = async () => { throw new TypeError('fetch failed'); };
  for (const [name, options] of Object.entries({
    offline: { fetchImpl: offline, cacheFile: freshCache() },
    'rate limited': { fetchImpl: api({ message: 'rate limit' }, 403), cacheFile: freshCache() },
    'unexpected body': { fetchImpl: api({ message: 'ok' }), cacheFile: freshCache() },
    'bad counts': { fetchImpl: api([repo('gh-wrapped', 'many')]), cacheFile: freshCache() },
    'broken cache': { fetchImpl: offline, cacheFile: broken },
  })) {
    assert.deepEqual(await loadStars(options), FALLBACK_STARS, name);
  }
});
