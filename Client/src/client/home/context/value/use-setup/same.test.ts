import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import type { Obstacle } from 'arm/protocol';

import { PRESETS } from 'arm/presets';

import { same } from './same';

const [one, several] = PRESETS;

describe('the same setup', () => {
  test('ignores ids and the order things were added in', () => {
    assert.ok(
      same(several, {
        stations: several.stations.toReversed().map((station, at) => {
          return { ...station, arm: `arm-${at}` };
        }),
        belts: several.belts.map((belt) => {
          return { ...belt, id: crypto.randomUUID() };
        }),
        pallets: several.pallets.toReversed(),
        obstacles: [],
      })
    );
  });

  test('tells setups apart by what stands where', () => {
    assert.ok(!same(one, several));
  });

  test('tells a pallet carrying the pile of another slot apart', () => {
    assert.ok(
      !same(one, {
        ...one,
        pallets: one.pallets.map((pallet) => {
          return { ...pallet, seed: 'elsewhere' };
        }),
      })
    );
  });

  test('tells a pallet set to another count apart', () => {
    assert.ok(
      !same(one, {
        ...one,
        pallets: one.pallets.map((pallet) => {
          return { ...pallet, count: pallet.count + 1 };
        }),
      })
    );
  });

  test('tells a belt running the other way apart', () => {
    assert.ok(
      !same(one, {
        ...one,
        belts: one.belts.map((belt) => {
          return { ...belt, cells: belt.cells.toReversed() };
        }),
      })
    );
  });

  test('tells an obstacle moved apart', () => {
    const box: Obstacle = {
      id: 'box',
      shape: 'block',
      min: { x: 0, y: 0, z: 0 },
      max: { x: 1, y: 1, z: 1 },
    };

    assert.ok(
      same(
        { ...one, obstacles: [box] },
        { ...one, obstacles: [{ ...box, id: 'other' }] }
      )
    );
    assert.ok(
      !same(
        { ...one, obstacles: [box] },
        { ...one, obstacles: [{ ...box, min: { ...box.min, x: 0.5 } }] }
      )
    );
  });
});
