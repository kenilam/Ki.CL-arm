import type { Floor } from 'arm/hub';
import { type Network, NUMBERS } from 'arm/policy';
import { start } from 'arm/training/start';

import { PLAY } from 'arm/gate/constants';
import type { Counts } from 'arm/gate/types';

import { arms, givenUp, still, working } from './arms';

/** Plays `floor` headless and counts what it did, by `network` or on rules. With `seconds` it plays that long; without, until nothing has been under way for a while, `PLAY.seconds` at most (D375). */
const play = ({
  floor,
  network = null,
  seconds,
}: {
  floor: Floor;
  network?: Network | null;
  seconds?: number;
}): Counts => {
  const started = start({ ...floor, policy: network && 'gate' }, network);
  const { hub, threads } = started;
  const tick = NUMBERS.steps * NUMBERS.tick;
  const ticks = Math.round((seconds ?? PLAY.seconds) / tick);
  const queued = new Set(
    floor.pallets.flatMap(({ queue }) => {
      return queue;
    })
  );
  const done = new Set<string>();
  let [count, quiet, busy, stops] = [0, 0, 0, 0];

  threads.forEach(({ link }) => {
    link.listen((report) => {
      stops += Number(report.type === 'held' && report.cause === 'sensor');
    });
  });

  while (
    count < ticks &&
    (seconds !== undefined || quiet * tick < PLAY.settled)
  ) {
    hub.tick(NUMBERS.steps);
    hub.drain().forEach(({ event }) => {
      if (event.type === 'note' && event.key === 'received') {
        done.add(event.values?.case ?? '');
      }
    });

    const all = arms(started);

    count += 1;
    busy += all.filter(working).length;
    quiet = still(all, hub) ? quiet + 1 : 0;
  }

  const left = givenUp(arms(started), hub);

  hub.close();

  return {
    queued: queued.size,
    done: queued.intersection(done).size,
    working: busy * tick,
    stops,
    givenUp: queued.difference(done).intersection(left).size,
    seconds: count * tick,
  };
};

export { play };
