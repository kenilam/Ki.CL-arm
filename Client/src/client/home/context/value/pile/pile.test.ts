import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { childIndex } from 'arm/grid/child';
import type { Case } from 'arm/station/spec';

import { capacity, locked, pallet, recount } from '.';

const laid = (cases: Case[]) => {
  return cases.map(({ id: _, ...rest }) => {
    return rest;
  });
};

describe('a pile', () => {
  test('holds its count, laid the same from the same slot, each case with an id of its own', () => {
    const at = { parent: { q: 0, r: 0 }, slot: 3 as const };
    const to = { q: 1, r: 0 };
    const first = pallet({ at, to, count: 8 });
    const again = pallet({ at, to, count: 8 });

    assert.equal(first.cases.length, 8);
    assert.deepEqual(laid(first.cases), laid(again.cases));
    assert.notDeepEqual(
      laid(first.cases),
      laid(pallet({ at: { ...at, slot: 4 }, to, count: 8 }).cases)
    );
    const ids = [...first.cases, ...again.cases].map(({ id }) => {
      return id;
    });

    assert.equal(new Set(ids).size, 16);
  });

  test('on another slot, laid and counted from the slot its pile came from', () => {
    const at = { parent: { q: 0, r: 0 }, slot: 3 as const };
    const to = { q: 1, r: 0 };
    const seed = childIndex({ ...at, slot: 4 });
    const moved = pallet({ at, to, count: 8, seed });

    assert.equal(moved.id, childIndex(at));
    assert.equal(moved.seed, seed);
    assert.deepEqual(
      laid(moved.cases),
      laid(pallet({ at: { ...at, slot: 4 }, to, count: 8 }).cases)
    );
    assert.equal(capacity({ id: moved.id, seed }), capacity({ id: seed }));
  });

  test('holds no more than its capacity, which a larger count stops at', () => {
    const at = { parent: { q: 0, r: 0 }, slot: 3 as const };
    const to = { q: 1, r: 0 };
    const most = capacity({ id: childIndex(at) });

    assert.ok(most >= 12);
    assert.equal(pallet({ at, to, count: most + 5 }).cases.length, most);
  });

  test('is locked while an arm holds it, a case on it is queued or it is leaving, not when its destination changes or a case has left it', () => {
    const at = { parent: { q: 0, r: 0 }, slot: 3 as const };
    const to = { q: 1, r: 0 };
    const fresh = {
      ...pallet({ at, to, count: 8 }),
      claimed: null,
      leaving: false,
      version: 0,
    };

    assert.equal(locked(fresh), null);
    assert.equal(locked({ ...fresh, version: 1 }), null);
    assert.equal(locked({ ...fresh, claimed: 'arm-a' }), 'held');
    assert.equal(locked({ ...fresh, leaving: true }), 'leaving');
    assert.equal(locked({ ...fresh, queue: [fresh.cases[0].id] }), 'queued');
    assert.equal(locked({ ...fresh, cases: fresh.cases.slice(1) }), null);
  });

  test('at a new count, keeps its cases where they are, fills the lowest free spot first with a case of its own, and takes cases off the top', () => {
    const at = { parent: { q: 0, r: 0 }, slot: 3 as const };
    const { id, cases } = pallet({ at, to: { q: 1, r: 0 }, count: 8 });
    const left = [...cases.slice(0, 2), ...cases.slice(3, 7)];
    const ids = (some: { id: string }[]) => {
      return some.map((one) => {
        return one.id;
      });
    };

    const more = recount({ id, cases: left, count: 8 });

    assert.deepEqual(ids(more.slice(0, 6)), ids(left));
    assert.deepEqual(more[6].at, cases[2].at);
    assert.notEqual(more[6].id, cases[2].id);
    assert.deepEqual(more[7].at, cases[7].at);
    assert.deepEqual(
      ids(recount({ id, cases: left, count: 4 })),
      ids(left.slice(0, 4))
    );
  });

  test('counts a spot taken by a case a rounding error off, and not by the case it rests on', () => {
    const at = { parent: { q: 0, r: 0 }, slot: 3 as const };
    const { id, cases } = pallet({
      at,
      to: { q: 1, r: 0 },
      count: capacity({ id: childIndex(at) }),
    });
    const below = cases.filter((one) => {
      return one.at.y === cases[0].at.y;
    });
    const nudged = below.map((one) => {
      return {
        ...one,
        at: { ...one.at, x: one.at.x + 1e-9, y: one.at.y - 1e-9 },
      };
    });

    const filled = recount({ id, cases: nudged, count: below.length + 1 });

    assert.equal(filled.length, below.length + 1);
    assert.deepEqual(filled.at(-1)?.at, cases[below.length].at);
  });
});
