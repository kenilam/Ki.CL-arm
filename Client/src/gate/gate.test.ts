import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import * as physics from 'arm/physics';
import type { Network } from 'arm/policy';
import { random } from 'arm/pile/random';
import { floor, ONE_PALLET, randomSet, SEVERAL_PALLETS } from 'arm/presets';

import { compare } from './compare';
import { play } from './play';
import type { Counts } from './types';

await physics.load();

const RULES: Counts = {
  queued: 20,
  done: 20,
  working: 200,
  stops: 2,
  givenUp: 0,
  seconds: 1800,
};

/** The measures `policy` fails on, against two seeds of `RULES`. */
const fails = (policy: Partial<Counts>) => {
  return compare({
    rules: [RULES, RULES],
    policy: [{ ...RULES, ...policy }, RULES],
  })
    .filter(({ passes }) => {
      return !passes;
    })
    .map(({ name }) => {
      return name;
    });
};

describe('the gate (D265)', () => {
  test('passes a policy that does as the rules floor does, or falls short within the margins (D375)', () => {
    assert.deepEqual(fails({}), []);
    assert.deepEqual(fails({ done: 18 }), []);
    assert.deepEqual(fails({ working: 240 }), []);
  });

  test('fails one that does too few cases, takes too long a case, or stops or gives up more than the rules floor', () => {
    assert.deepEqual(fails({ done: 17 }), ['done']);
    assert.deepEqual(fails({ working: 241 }), ['pace']);
    assert.deepEqual(fails({ stops: 3 }), ['stops']);
    assert.deepEqual(fails({ givenUp: 1 }), ['givenUp']);
  });

  test('fails one that does nothing', () => {
    const nothing = { ...RULES, done: 0, working: 0, stops: 0 };

    assert.deepEqual(
      compare({ rules: [RULES], policy: [nothing] })
        .filter(({ passes }) => {
          return !passes;
        })
        .map(({ name }) => {
          return name;
        }),
      ['done', 'pace']
    );
  });
});

describe('a floor the gate plays', () => {
  /** One pallet with only the case on top queued. */
  const one = () => {
    return floor({
      preset: ONE_PALLET,
      pick: (ids) => {
        return ids.slice(-1);
      },
    });
  };

  test('ends on rules once its case is on a pallet at the end of the belt, with no time to play given (D375)', () => {
    const { seconds, working, ...counts } = play({ floor: one() });

    assert.deepEqual(counts, { queued: 1, done: 1, stops: 0, givenUp: 0 });
    assert.ok(working > 0 && seconds < 90, `${working} of ${seconds}`);
  });

  test('counts a case already on its pallet as done only, though its arm stopped with it queued to be straightened', () => {
    const { done, givenUp, queued } = play({
      floor: floor({ preset: SEVERAL_PALLETS, pick: randomSet(random(2)) }),
    });

    assert.deepEqual(
      { done, givenUp, queued },
      { done: 10, givenUp: 2, queued: 12 }
    );
  });

  test('plays a policy the time given, and counts its stops and the case it gave up (D372)', () => {
    // Never moves, so every goal ends as a stall.
    const still: Network = [
      {
        weights: new Float32Array(6 * 1971),
        bias: new Float32Array(6),
        activation: null,
      },
    ];
    const counts = play({ floor: one(), network: still, seconds: 32 });

    assert.equal(counts.seconds, 32);
    assert.deepEqual(
      [counts.done, counts.stops, counts.givenUp],
      [0, 3, 1],
      JSON.stringify(counts)
    );
  });
});
