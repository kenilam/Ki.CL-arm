import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as physics from 'arm/physics';

import { edges } from './edges';
import { run } from './run';

await physics.load();

const ran = Object.fromEntries(
  edges().map(({ name, input }) => {
    return [
      name,
      run(input).map(({ output: { before, after } }) => {
        return {
          verdict: before.verdict,
          reason: before.reason,
          picked: before.carried.judged.picked !== null,
          cut: after.cut,
          event: after.carried.event,
          vacuum: after.carried.vacuum,
          slow: before.carried.slow !== null,
        };
      }),
    ];
  })
);

test('a missed pick is judged on the tick after the valve opens (D343, D351)', () => {
  assert.deepEqual(
    ran.missed.map(({ event, reason }) => {
      return { event, reason };
    }),
    [
      { event: 'missed', reason: null },
      { event: null, reason: 'missed' },
    ]
  );
});

test('a grip takes the case on its tick and the judge picks it up on the next', () => {
  assert.deepEqual(
    ran.grip.map(({ event, picked }) => {
      return { event, picked };
    }),
    [
      { event: 'take', picked: false },
      { event: null, picked: true },
    ]
  );
});

test('a release is followed by done on the next tick', () => {
  assert.deepEqual(
    ran.release.map(({ event, verdict }) => {
      return { event, verdict };
    }),
    [
      { event: 'release', verdict: null },
      { event: null, verdict: 'done' },
    ]
  );
});

test('a case let go with nothing under it fails as dropped on the next tick (D393)', () => {
  assert.deepEqual(
    ran.dropped.map(({ event, reason }) => {
      return { event, reason };
    }),
    [
      { event: 'release', reason: null },
      { event: null, reason: 'dropped' },
    ]
  );
});

test('a cut carries into the next tick, and numbers past 1 are held to it (D359)', () => {
  assert.deepEqual(
    ran.cut.map(({ cut }) => {
      return cut;
    }),
    [true, true]
  );
  assert.deepEqual(
    ran.held.map(({ vacuum }) => {
      return vacuum;
    }),
    [-1, -1]
  );
});

test('a slow start keeps its cap until the pad is 0.3 m from where it began (D368)', () => {
  assert.deepEqual(
    ['lift-in', 'lift-out'].map((name) => {
      return ran[name].map(({ slow }) => {
        return slow;
      });
    }),
    [
      [true, true],
      [false, false],
    ]
  );
});
