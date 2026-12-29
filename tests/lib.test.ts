import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { excerpt, formatDate, yearOf } from '../lib/format.ts';
import { buildHref, matchesSearch, paginate } from '../lib/paginate.ts';
import { needsTranslation, splitText, translateText } from '../lib/translate.ts';
import { createTtlCache } from '../lib/ttlCache.ts';
import { getYouTubeId } from '../lib/youtube.ts';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

test('paginate falls back to a page that exists', () => {
  const list = [1, 2, 3, 4, 5];
  assert.deepEqual(paginate(list, '2', 2), { items: [3, 4], currentPage: 2, totalPages: 3 });
  assert.equal(paginate(list, 'abc', 2).currentPage, 1);
  assert.equal(paginate(list, '-4', 2).currentPage, 1);
  assert.equal(paginate(list, '99', 2).currentPage, 3);
  assert.deepEqual(paginate([], undefined, 2), { items: [], currentPage: 1, totalPages: 1 });
});

test('matchesSearch needs every word, in any text', () => {
  assert.ok(matchesSearch('নলকূপ পানি', 'নলকূপ স্থাপন', 'বিশুদ্ধ পানি'));
  assert.ok(!matchesSearch('নলকূপ শিক্ষা', 'নলকূপ স্থাপন', undefined));
  assert.ok(matchesSearch('  ', 'anything'));
});

test('buildHref leaves out empty values', () => {
  assert.equal(buildHref('/gallery', { page: 2, category: '', year: undefined }), '/gallery?page=2');
  assert.equal(buildHref('/gallery', {}), '/gallery');
});

test('getYouTubeId reads every link form and refuses other sites', () => {
  for (const url of [
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3',
    'https://youtu.be/dQw4w9WgXcQ?si=x',
    'https://m.youtube.com/shorts/dQw4w9WgXcQ',
    'https://www.youtube.com/embed/dQw4w9WgXcQ',
  ]) {
    assert.equal(getYouTubeId(url), 'dQw4w9WgXcQ', url);
  }
  assert.equal(getYouTubeId('https://evil.example/watch?v=dQw4w9WgXcQ'), null);
  assert.equal(getYouTubeId('not a link'), null);
});

test('dates use the Dhaka day', () => {
  assert.match(formatDate('2025-04-19T20:00:00Z', 'en'), /20/);
  assert.equal(yearOf('2025-12-31T20:00:00Z'), 2026);
  assert.equal(yearOf('nonsense'), undefined);
});

test('excerpt keeps short text and cuts long text', () => {
  assert.equal(excerpt('short', 20), 'short');
  assert.ok(excerpt('word '.repeat(50), 20).length <= 21);
});

test('text already in the target language is not sent for translation', () => {
  assert.ok(!needsTranslation('বাংলা লেখা', 'bn'));
  assert.ok(needsTranslation('বাংলা লেখা', 'en'));
  assert.ok(!needsTranslation('12345', 'en'));
});

test('splitText loses nothing', () => {
  const text = 'এক দুই তিন। '.repeat(500);
  const parts = splitText(text, 300);
  assert.equal(parts.join(''), text);
  assert.ok(parts.every((part) => part.length <= 300));
});

test('a failed translation returns the original and is tried again', async () => {
  let calls = 0;
  globalThis.fetch = (async () => {
    calls += 1;
    if (calls === 1) return new Response('', { status: 502 });
    return Response.json([[['Hello', 'হ্যালো']]]);
  }) as typeof fetch;
  assert.equal(await translateText('হ্যালো', 'en'), 'হ্যালো');
  assert.equal(await translateText('হ্যালো', 'en'), 'Hello');
});

test('the cache shares loads, expires, and survives a failing API', async () => {
  let clock = 0;
  let calls = 0;
  let failing = false;
  const get = createTtlCache(
    async (key) => {
      calls += 1;
      if (failing) throw new Error('down');
      return `${key}${calls}`;
    },
    { ttlMs: 10, maxStaleMs: 100, maxEntries: 2, now: () => clock }
  );
  assert.deepEqual(await Promise.all([get('a'), get('a')]), ['a1', 'a1']);
  clock = 5;
  assert.equal(await get('a'), 'a1');
  clock = 11;
  assert.equal(await get('a'), 'a2');
  failing = true;
  clock = 30;
  assert.equal(await get('a'), 'a2');
  clock = 500;
  await assert.rejects(get('a'));
  await assert.rejects(get('b'));
});
