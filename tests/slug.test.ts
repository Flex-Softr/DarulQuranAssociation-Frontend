import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isSlug, toSlug } from '../lib/slug.ts';

test('toSlug writes Bengali and English titles in English letters', () => {
  assert.equal(toSlug('নলকূপ স্থাপন ২০২৬'), 'nolokup-sthapon-2026');
  assert.equal(toSlug('  Winter Clothes & Food! '), 'winter-clothes-food');
  assert.equal(toSlug('দায়িত্ব'.normalize('NFC')), toSlug('দায়িত্ব'.normalize('NFD')));
  assert.equal(toSlug('!!'), '');
});

test('isSlug keeps older addresses valid and refuses what breaks a link', () => {
  for (const good of ['winter_clothes', 'tube-well', 'নলকূপ']) assert.equal(isSlug(good), true, good);
  for (const bad of ['', 'a b', 'a/b', 'a?b', 'a#b']) assert.equal(isSlug(bad), false, bad);
});
