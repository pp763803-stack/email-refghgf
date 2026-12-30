import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractExplainContextFromSnapshot,
  normalizeExplainText,
} from './extractExplainContext';

test('normalizeExplainText collapses whitespace and truncates long strings cleanly', () => {
  assert.equal(normalizeExplainText('  hello   world \n test  '), 'hello world test');
  const long = 'a'.repeat(250);
  const out = normalizeExplainText(long, 50);
  assert.equal(out.length, 50);
  assert.ok(out.endsWith('…'));
});

test('extractExplainContextFromSnapshot prioritizes image alt and aria-label', () => {
  const fromImg = extractExplainContextFromSnapshot(
    [{ tagName: 'img', alt: 'Cybersecurity robot analyzing email logs' }],
    'Introduction',
  );
  assert.equal(fromImg, 'Cybersecurity robot analyzing email logs');

  const fromAria = extractExplainContextFromSnapshot(
    [{ tagName: 'svg', ariaLabel: 'SPF, DKIM, and DMARC authentication schematic' }],
    'Working Principle',
  );
  assert.equal(fromAria, 'SPF, DKIM, and DMARC authentication schematic');
});

test('extractExplainContextFromSnapshot reads semantic text and falls back to slide title', () => {
  const fromHeading = extractExplainContextFromSnapshot(
    [{ tagName: 'h3', textContent: 'The Threat Landscape' }],
    'Introduction',
  );
  assert.equal(fromHeading, 'The Threat Landscape');

  const fallback = extractExplainContextFromSnapshot([], 'Cisco Packet Tracer');
  assert.equal(fallback, 'Cisco Packet Tracer');
});
