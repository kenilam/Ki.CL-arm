import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Obstacle } from 'arm/protocol';

import { sent } from './sent';

const EMPTY: Parameters<typeof sent>[0] = {
  obstacles: [],
  outbound: {},
  stations: [],
  structure: {
    cells: [],
    lines: [],
    leaving: { cells: new Set<string>(), lines: new Set<string>() },
  },
  targets: [],
};

test('the floor follows what the hub sends before the page draws it', () => {
  const box: Obstacle = {
    id: 'block-1',
    shape: 'block',
    min: { x: 0, y: 0, z: 0 },
    max: { x: 1, y: 1, z: 1 },
  };
  const blocked = sent(EMPTY, { type: 'obstacles', list: 1, boxes: [box] });

  assert.deepEqual(blocked.obstacles, [box]);
  assert.deepEqual(blocked.targets, []);
});

test('each receival pallet an arm puts down is added after its others', () => {
  const put = (
    floor: Parameters<typeof sent>[0],
    at: [number, number, number]
  ) => {
    return sent(floor, {
      type: 'event',
      hex: { q: 0, r: 0 },
      arm: 'arm-a',
      event: { type: 'pallet', at },
    });
  };

  assert.deepEqual(put(put(EMPTY, [1, 0, 0]), [2, 0, 0]).outbound, {
    'arm-a': [
      [1, 0, 0],
      [2, 0, 0],
    ],
  });
});

test('a note leaves the floor as it is', () => {
  assert.equal(
    sent(EMPTY, {
      type: 'event',
      hex: { q: 0, r: 0 },
      arm: 'arm-a',
      event: { type: 'note', key: 'picked', level: 'confirm' },
    }),
    EMPTY
  );
});
