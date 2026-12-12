import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as walker from 'arm/walker';

import { WAKE } from './constants';
import { measure } from './measure';
import { meter } from './meter';
import { walking } from './walking';

test("the report gives the walkers' share of each update and each walker's steps since the last report, from every tick measured (D188)", () => {
  const session = { meter: meter({ since: 0 }) };
  const tick = (stepped: Map<string, { took: number; searches: number }>) => {
    measure(session, {
      took: 10,
      wall: WAKE,
      steps: 16,
      playing: true,
      stepped: {
        took: [...stepped.values()].reduce((sum, { took }) => {
          return sum + took;
        }, 1),
        walkers: stepped,
      },
    });
  };
  const w1 = walker.create({ id: 'w1', at: { x: 0, z: 0 }, height: 1.75 });
  const w2 = walker.create({ id: 'w2', at: { x: 2, z: 0 }, height: 1.6 });

  tick(new Map([['w1', { took: 2, searches: 1 }]]));
  tick(
    new Map([
      ['w1', { took: 3, searches: 0 }],
      ['w2', { took: 1, searches: 2 }],
    ])
  );

  const { walking: load, walkers } = walking({
    meter: session.meter,
    walkers: [w1, w2],
  });

  assert.equal(
    load,
    (3 + 5) / 2 / WAKE,
    'the mean of what walking took a tick, as a share of a wake'
  );
  assert.deepEqual(walkers, [
    { walker: 'w1', took: 5, searches: 1, state: 'waiting' },
    { walker: 'w2', took: 1, searches: 2, state: 'waiting' },
  ]);
});

test('a walker added since the last tick measured has nothing to report yet', () => {
  const { walkers } = walking({
    meter: meter({ since: 0 }),
    walkers: [walker.create({ id: 'w1', at: { x: 0, z: 0 }, height: 1.75 })],
  });

  assert.deepEqual(walkers, [
    { walker: 'w1', took: 0, searches: 0, state: 'waiting' },
  ]);
});
