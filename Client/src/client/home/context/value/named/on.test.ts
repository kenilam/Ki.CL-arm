import assert from 'node:assert/strict';
import { test } from 'node:test';

import { on } from './on';

const one = (id: string, x: number, z: number) => {
  return {
    id,
    mass: 1,
    size: [0.3, 0.2, 0.3] as [number, number, number],
    at: { x, y: 0.25, z },
    yaw: 0,
  };
};

test('a receival pallet holds the cases over it, placed from its centre', () => {
  const cases = [one('over', 1.5, 2.25), one('beside', 2.5, 2)];

  assert.deepEqual(on({ at: [1, 0, 2], cases }), [
    { ...one('over', 0.5, 0.25) },
  ]);
});
