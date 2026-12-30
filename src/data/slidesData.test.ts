import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PIPELINE_STEPS, SLIDES_META, SLIDE_IMAGES } from './slidesData';

test('all slide images use local generated asset paths that exist on disk', () => {
  const entries = Object.entries(SLIDE_IMAGES);
  assert.ok(entries.length >= 7, 'Expected image mappings for all 7 slides');

  for (const [key, src] of entries) {
    assert.ok(
      src.startsWith('/src/assets/images/'),
      `Image "${key}" must use a local generated asset path, got: ${src}`,
    );
    const absolutePath = path.resolve(process.cwd(), src.slice(1));
    assert.ok(
      fs.existsSync(absolutePath),
      `Asset file missing on disk for "${key}": ${absolutePath}`,
    );
    assert.ok(
      !/(intro_security|applications_soc|advantages_inbox|disadvantages_ops|conclusion_team)/.test(src),
      `Expected human-free robot/server asset for "${key}", got: ${src}`,
    );
  }
});

test('deck defines all 7 slides and 4 pipeline steps cleanly', () => {
  assert.equal(SLIDES_META.length, 7);
  assert.equal(PIPELINE_STEPS.length, 4);
  for (const step of PIPELINE_STEPS) {
    assert.ok(step.image.startsWith('/src/assets/images/'));
  }
});
