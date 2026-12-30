import test from 'node:test';
import assert from 'node:assert/strict';
import { BoundedExplainCache, buildExplainCacheKey } from './explainCache';

test('buildExplainCacheKey normalizes whitespace and casing', () => {
  const a = buildExplainCacheKey({
    slideTitle: '  Working Principle ',
    selectedText: 'SPF,  DKIM & DMARC',
    question: 'Why   does it matter?',
  });
  const b = buildExplainCacheKey({
    slideTitle: 'working principle',
    selectedText: 'spf, dkim & dmarc',
    question: 'why does it matter?',
  });
  assert.equal(a, b);
});

test('BoundedExplainCache evicts oldest entry when capacity is exceeded', () => {
  let time = 1000;
  const cache = new BoundedExplainCache(2, 10_000, () => time);

  cache.set('k1', 'First');
  cache.set('k2', 'Second');
  // Touch k1 so k2 becomes the oldest entry.
  assert.equal(cache.get('k1'), 'First');
  cache.set('k3', 'Third');

  assert.equal(cache.size, 2);
  assert.equal(cache.get('k2'), undefined);
  assert.equal(cache.get('k1'), 'First');
  assert.equal(cache.get('k3'), 'Third');

  // Verify TTL expiration.
  time += 10_001;
  assert.equal(cache.get('k1'), undefined);
});

test('BoundedExplainCache ignores empty values', () => {
  const cache = new BoundedExplainCache(5, 5000);
  cache.set('empty', '   ');
  assert.equal(cache.size, 0);
  assert.equal(cache.get('empty'), undefined);
});
