import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as physics from 'arm/physics';
import { floor, ONE_PALLET } from 'arm/presets';

import { keep } from './keep';
import { play } from './play';

await physics.load();

test('a keeper holds every record within its window of an event, and one in every few of the rest (D283)', () => {
  const kept = keep<number>({ window: 3, every: 10 });

  Array.from({ length: 100 }, (_unused, index) => {
    return kept.add({ sample: index, event: index === 50 });
  });

  assert.deepEqual(
    kept.kept(),
    [9, 19, 29, 39, 47, 48, 49, 50, 51, 52, 53, 59, 69, 79, 89, 99]
  );
});

test('a rules floor played headless gives records of its arm going for a case and carrying it, with the goal it works toward (D267, D283)', () => {
  const seconds = 15;
  const kept = play({
    floor: floor({
      preset: ONE_PALLET,
      pick: (ids) => {
        return ids;
      },
    }),
    seconds,
    window: 0.25,
    every: 1,
  });
  const going = kept.find(({ goal }) => {
    return goal.stage === 'case';
  });
  const carrying = kept.find(({ goal }) => {
    return goal.stage === 'carrying';
  });

  assert.ok(kept.length >= seconds && kept.length < seconds / 0.032 / 2);
  assert.ok(going && carrying, 'the arm went for a case and carried it');
  assert.equal(going.reading.goal?.id, going.goal.case);
  assert.equal(carrying.reading.holding, carrying.goal.case);
  assert.ok(carrying.goal.spot, 'the job sets the case down somewhere');
  assert.deepEqual(
    carrying.goal.spot.size.toSorted(),
    carrying.reading.goal?.size.toSorted(),
    'the spot holds the case it carries'
  );
  assert.ok(
    kept.some(({ drive, next }) => {
      return drive.joints.yaw !== next.joints.yaw;
    }),
    'the records hold the rules arm moving'
  );
});
