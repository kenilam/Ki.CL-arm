import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { belt } from './belt';
import { corners } from './corners';

const LINE = {
  id: 'belt',
  origin: { x: 1, z: 2 },
  heading: Math.PI / 6,
  start: 0,
  span: 4,
  end: 4,
  height: 0.8,
  width: 0.5,
  speed: 1,
};

describe('belt', () => {
  test('lies along the way the belt runs', () => {
    const box = belt({ lines: [LINE] } as Parameters<typeof belt>[0], 'belt');
    const [cos, sin] = [Math.cos(LINE.heading), Math.sin(LINE.heading)];

    corners(box!).forEach(({ x, z }) => {
      const along = (x - LINE.origin.x) * cos + (z - LINE.origin.z) * sin;
      const across = -(x - LINE.origin.x) * sin + (z - LINE.origin.z) * cos;

      assert.ok(along > -1e-9 && along < LINE.end + 1e-9);
      assert.ok(Math.abs(Math.abs(across) - LINE.width / 2) < 1e-9);
    });
  });
});
