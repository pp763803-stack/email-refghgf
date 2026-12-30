import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PIPELINE_STEPS, SLIDES_META, SLIDE_IMAGES } from './slidesData';

test('all slide images use public /images/*.jpg paths that exist on disk', () => {
  const entries = Object.entries(SLIDE_IMAGES);
  assert.ok(entries.length >= 7, 'Expected image mappings for all 7 slides');

  for (const [key, src] of entries) {
    assert.ok(
      /^\/images\/[a-z0-9-]+\.jpg$/i.test(src),
      `Image "${key}" must use a clean /images/*.jpg path, got: ${src}`,
    );
    const absolutePath = path.resolve(process.cwd(), 'public', src.slice(1));
    assert.ok(
      fs.existsSync(absolutePath),
      `Public asset file missing on disk for "${key}": ${absolutePath}`,
    );
    assert.ok(
      fs.statSync(absolutePath).size > 0,
      `Public asset file is empty for "${key}": ${absolutePath}`,
    );
  }
});

test('deck defines all 7 slides and 4 pipeline steps cleanly', () => {
  assert.equal(SLIDES_META.length, 7);
  assert.equal(PIPELINE_STEPS.length, 4);
  for (const step of PIPELINE_STEPS) {
    assert.ok(step.image.startsWith('/images/'));
  }
});
