import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { DECK } from 'arm/station/constants';
import { LAYOUT, WORLD } from 'arm/station/fixture';
import { spots } from 'arm/station/placement';
import { extent, place } from 'arm/station/world';

describe('placement', () => {
  test('the first case goes flush in a corner of the empty buffer, on the boards', () => {
    const [best] = spots(LAYOUT, WORLD, '0-0-0');
    const box = extent(
      place(WORLD, '0-0-0', best.at, best.facing).cases['0-0-0']
    );

    assert.ok(Math.abs(box.min.y - DECK) < 0.001);
    assert.ok(
      Math.min(Math.abs(box.min.x + 0.6), Math.abs(box.max.x - 0.6)) < 0.03
    );
    assert.ok(
      Math.min(Math.abs(box.min.z - 1.012), Math.abs(box.max.z - 2.012)) < 0.03
    );
  });

  test('the next case packs against the first, with no gap to speak of', () => {
    const [first] = spots(LAYOUT, WORLD, '0-0-0');
    const state = place(WORLD, '0-0-0', first.at, first.facing);
    const [next] = spots(LAYOUT, state, '0-0-1');
    const a = extent(state.cases['0-0-0']);
    const b = extent(
      place(state, '0-0-1', next.at, next.facing).cases['0-0-1']
    );
    const gap = Math.min(
      Math.abs(b.min.x - a.max.x),
      Math.abs(a.min.x - b.max.x),
      Math.abs(b.min.z - a.max.z),
      Math.abs(a.min.z - b.max.z)
    );

    assert.ok(gap < 0.02, `gap ${gap}`);
  });

  test('a place over a queued case comes after every place that buries nothing', () => {
    const [first] = spots(LAYOUT, WORLD, '0-0-0');
    const state = place(WORLD, '0-0-0', first.at, first.facing);
    const found = spots(LAYOUT, state, '0-0-1', ['0-0-0']);
    const burying = found.findIndex(({ buries }) => {
      return buries.length;
    });

    assert.ok(burying > 0, `first burying place at ${burying}`);
    assert.ok(
      found.slice(burying).every(({ buries }) => {
        return buries.length;
      })
    );
  });
});
