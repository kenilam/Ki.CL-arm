import assert from 'node:assert/strict';
import { test } from 'node:test';

import { differs } from './differs';

test('numbers within 1e-12 count as the same and anything else must match exactly, the first difference named by its path (D302)', () => {
  const committed = {
    cases: [{ name: 'sampled', output: { target: [0.1, 0.2], cut: true } }],
  };
  const written = (target: number[], cut = true) => {
    return { cases: [{ name: 'sampled', output: { target, cut } }] };
  };

  assert.equal(
    differs({ actual: written([0.1 + 1e-15, 0.2]), expected: committed }),
    null
  );
  assert.equal(
    differs({ actual: written([0.1, 0.2 + 1e-11]), expected: committed }),
    '.cases[0].output.target[1]'
  );
  assert.equal(
    differs({ actual: written([0.1, 0.2], false), expected: committed }),
    '.cases[0].output.cut'
  );
  assert.equal(
    differs({ actual: written([0.1]), expected: committed }),
    '.cases[0].output.target'
  );
  assert.equal(
    differs({ actual: { ...committed, more: 1 }, expected: committed }),
    '.more'
  );
});
