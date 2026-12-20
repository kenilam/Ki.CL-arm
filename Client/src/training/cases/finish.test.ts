import assert from 'node:assert/strict';
import { test } from 'node:test';

import { finish } from './finish';
import type { Part } from './types';

/** A part whose one bar sits at 0, its input how far from it. */
const PART: Part<number, boolean> = {
  count: 1000,
  candidates: () => {
    return [];
  },
  bars: (input) => {
    return { bar: Math.abs(input) };
  },
  output: (input) => {
    return input > 0;
  },
};

test("a part's cases drop the sampled inputs within its tolerance of a bar and keep every edge, each with the engine's output (D269, D287)", () => {
  const cases = finish({
    part: PART,
    candidates: [
      { name: 'sampled', input: 1e-9 },
      { name: 'sampled', input: -2 },
      { name: 'sampled', input: 3 },
      { name: 'edge-in', input: 1e-3 },
      { name: 'edge-out', input: -1e-3 },
    ],
    tolerance: { bar: 1e-6 },
  });

  assert.deepEqual(
    cases.toSorted((one, other) => {
      return one.input - other.input;
    }),
    [
      { name: 'sampled', input: -2, output: false },
      { name: 'edge-out', input: -1e-3, output: false },
      { name: 'edge-in', input: 1e-3, output: true },
      { name: 'sampled', input: 3, output: true },
    ]
  );
});

test('an edge within its tolerance of its bar stops the cases being written', () => {
  assert.throws(() => {
    return finish({
      part: PART,
      candidates: [{ name: 'edge-in', input: 1e-9 }],
      tolerance: { bar: 1e-6 },
    });
  }, /edge-in/);
});
