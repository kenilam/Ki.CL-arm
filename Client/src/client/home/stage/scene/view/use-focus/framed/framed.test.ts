import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { childCentre } from 'arm/grid';
import * as hex from 'arm/grid/hex';
import { LINK } from 'arm/model/kinematics';

import { framed } from '.';

type Floor = Parameters<typeof framed>[0];

const near = (a = NaN, b: number) => {
  return Math.abs(a - b) < 1e-9;
};

const A = { q: 0, r: 0 };
const ACROSS = (hex.RADIUS * Math.sqrt(3)) / 2;
const PALLET: Floor['targets'][number] = {
  id: 'pallet',
  at: { parent: A, slot: 0 },
  to: A,
  queue: [],
  cases: [
    {
      id: 'case',
      mass: 1,
      size: [0.4, 0.3, 0.4],
      at: { x: 0, y: 0.3, z: 0 },
      yaw: 0,
    },
  ],
  version: 0,
  claimed: null,
  leaving: false,
  count: 1,
};
const FLOOR: Floor = {
  selected: '',
  standing: (box) => {
    return box;
  },
  obstacles: [
    {
      id: 'wall',
      shape: 'block',
      min: { x: 4, y: 0, z: 4 },
      max: { x: 5, y: 1, z: 6 },
    },
  ],
  stations: [
    {
      arm: 'arm',
      hex: A,
      layout: { belts: [] } as unknown as Floor['stations'][number]['layout'],
    },
  ],
  targets: [PALLET],
  structure: {
    cells: [{ arm: 'arm', hex: A }],
    lines: [],
    leaving: { cells: new Set(), lines: new Set() },
  } as unknown as Floor['structure'],
  lines: [
    {
      id: 'belt',
      origin: { x: 0, z: 0 },
      heading: Math.PI / 2,
      start: 1,
      span: 3,
      end: 3,
      height: 0.8,
      width: 0.5,
      speed: 1,
    },
  ],
};

describe('framed', () => {
  test('frames an obstacle by its own box', () => {
    const box = framed({ ...FLOOR, selected: 'wall' })?.box;

    assert.deepEqual(box?.min, FLOOR.obstacles[0].min);
    assert.deepEqual(box?.max, FLOOR.obstacles[0].max);
  });

  test("frames an arm by its hex's own corners, as tall as the arm stands at rest (D241)", () => {
    const box = framed({ ...FLOOR, selected: 'arm' })?.box;

    assert.ok(near(box?.min.x, -hex.RADIUS) && near(box?.max.x, hex.RADIUS));
    assert.ok(near(box?.min.z, -ACROSS) && near(box?.max.z, ACROSS));
    assert.equal(box?.min.y, 0);
    assert.ok(near(box?.max.y, LINK.base + LINK.upper));
  });

  test("frames a pallet with its arm's hex, in front of an arm that works no belt", () => {
    const found = framed({ ...FLOOR, selected: 'pallet' });

    assert.ok(near(found?.box.min.x, -hex.RADIUS));
    assert.ok(near(found?.box.min.z, -ACROSS));
    assert.ok(near(found?.box.max.y, LINK.base + LINK.upper));
    assert.deepEqual(found?.looking, {
      from: childCentre(PALLET.at),
      to: hex.centre(A),
    });
  });

  test('looks at an arm and its pallet toward the nearest point of its belt', () => {
    const worked: Floor = {
      ...FLOOR,
      stations: [
        {
          ...FLOOR.stations[0],
          layout: {
            belts: [{ id: 'belt' }],
          } as unknown as Floor['stations'][number]['layout'],
        },
      ],
    };
    const way = { from: hex.centre(A), to: { x: 0, z: 1 } };

    for (const selected of ['arm', 'pallet']) {
      const looking = framed({ ...worked, selected })?.looking;

      assert.ok(near(looking?.to.x, way.to.x) && near(looking?.to.z, way.to.z));
      assert.deepEqual(looking?.from, way.from);
    }
  });

  test('looks no set way at an arm that works no belt, or at a belt', () => {
    assert.equal(framed({ ...FLOOR, selected: 'arm' })?.looking, null);
    assert.equal(framed({ ...FLOOR, selected: 'belt' })?.looking, null);
  });

  test("frames a belt by its length, on the floor's axes as it runs, and fits its turned box's corners", () => {
    const found = framed({ ...FLOOR, selected: 'belt' });
    const box = found?.box;

    assert.equal(box?.yaw, undefined);
    assert.equal(found?.points.length, 8);
    assert.ok(near((box?.max.z ?? 0) - (box?.min.z ?? 0), 2));
    assert.ok(near((box?.max.x ?? 0) - (box?.min.x ?? 0), 0.5));
    assert.ok(near(((box?.min.z ?? 0) + (box?.max.z ?? 0)) / 2, 2));
    assert.equal(box?.max.y, 0.8);
  });

  test('frames nothing for an id that is on no list', () => {
    assert.equal(framed({ ...FLOOR, selected: 'gone' }), null);
  });
});
