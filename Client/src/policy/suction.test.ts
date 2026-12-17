import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Placement, Point, Quaternion } from 'arm/protocol';

import { pressing } from './pressing';
import { suction } from './suction';

/** A case 40 cm square and 30 cm high, its top at 0.3 m, level. */
const GOAL: Placement = {
  id: 'c1',
  size: [0.4, 0.3, 0.4],
  at: { x: 0, y: 0.15, z: 1.4 },
  quaternion: { x: 0, y: 0, z: 0, w: 1 },
};

/** The pad facing straight down, its 28 cm side along the arm's x. */
const DOWN: Quaternion = { x: Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 };

/** `quaternion` turned further by `degrees` about the arm's `axis`. */
const turned = (
  { x, y, z, w }: Quaternion,
  axis: 'y' | 'z',
  degrees: number
): Quaternion => {
  const half = (degrees * Math.PI) / 360;
  const [s, c] = [Math.sin(half), Math.cos(half)];
  const [ry, rz] = axis === 'y' ? [s, 0] : [0, s];

  return {
    x: c * x + ry * z - rz * y,
    y: c * y + ry * w + rz * x,
    z: c * z - ry * x + rz * w,
    w: c * w - ry * y - rz * z,
  };
};

const pad = (at: Point, quaternion = DOWN) => {
  return { at, quaternion };
};

test('the pad presses on a case with every corner of its face over the face it faces and within the stroke of it (D286)', () => {
  const on = (at: Point, quaternion?: Quaternion) => {
    return pressing({ pad: pad(at, quaternion), goal: GOAL });
  };

  assert.equal(on({ x: 0, y: 0.3, z: 1.4 }), true);
  assert.equal(on({ x: 0, y: 0.309, z: 1.4 }), true);
  assert.equal(on({ x: 0, y: 0.311, z: 1.4 }), false, 'past the stroke');
  assert.equal(on({ x: 0.05, y: 0.3, z: 1.4 }), true);
  assert.equal(
    on({ x: 0.07, y: 0.3, z: 1.4 }),
    false,
    'a corner past the edge'
  );
  assert.equal(on({ x: 0, y: 0.3, z: 1.4 + 0.09 }), true);
  assert.equal(
    on({ x: 0, y: 0.3, z: 1.4 + 0.11 }),
    false,
    'a corner past the edge'
  );
  assert.equal(on({ x: 0, y: 0.305, z: 1.4 }, turned(DOWN, 'z', 1.5)), true);
  assert.equal(
    on({ x: 0, y: 0.305, z: 1.4 }, turned(DOWN, 'z', 5)),
    false,
    'tilted'
  );
  assert.equal(
    on({ x: 0, y: 0.3, z: 1.4 }, turned(DOWN, 'y', 90)),
    true,
    'turned square to the case'
  );
});

test('the valve opens above its bar, shuts below its negative and otherwise stays, taking the goal case only as it opens on it (D274)', () => {
  const at = { x: 0, y: 0.3, z: 1.4 };
  const away = { x: 1, y: 0.3, z: 1.4 };
  const valve = (given: {
    vacuum: number;
    open: boolean;
    holding?: boolean;
    at?: Point;
    goal?: Placement | null;
  }) => {
    return suction({
      vacuum: given.vacuum,
      open: given.open,
      holding: given.holding ?? false,
      pad: pad(given.at ?? at),
      goal: given.goal === undefined ? GOAL : given.goal,
    });
  };

  assert.deepEqual(valve({ vacuum: 0.6, open: false }), {
    open: true,
    event: 'take',
  });
  assert.deepEqual(valve({ vacuum: 0.6, open: false, at: away }), {
    open: true,
    event: 'missed',
  });
  assert.deepEqual(valve({ vacuum: 0.6, open: false, goal: null }), {
    open: true,
    event: 'missed',
  });
  assert.deepEqual(valve({ vacuum: 0.4, open: false }), {
    open: false,
    event: null,
  });
  assert.deepEqual(valve({ vacuum: 0.6, open: true, holding: true }), {
    open: true,
    event: null,
  });
  assert.deepEqual(valve({ vacuum: -0.4, open: true, holding: true }), {
    open: true,
    event: null,
  });
  assert.deepEqual(valve({ vacuum: -0.6, open: true, holding: true }), {
    open: false,
    event: 'release',
  });
  assert.deepEqual(valve({ vacuum: -0.6, open: true }), {
    open: false,
    event: null,
  });
});
