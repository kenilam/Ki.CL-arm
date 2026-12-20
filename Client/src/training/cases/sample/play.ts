import type { Saved } from 'arm/controller/state';
import type { Floor } from 'arm/hub';
import { NUMBERS } from 'arm/policy';

import { goal } from 'arm/training/goal';
import { start } from 'arm/training/start';

import { happened } from './happened';
import { keep } from './keep';
import type { Sample } from './types';

/** Plays `floor` headless for `seconds` of floor time, reading each arm every 16 steps, and its station's job and cases each time its plan changes, and gives the records kept within `window` seconds of an event and one every `every` seconds of the rest (D283). */
const play = ({
  floor,
  seconds,
  window,
  every,
}: {
  floor: Floor;
  seconds: number;
  window: number;
  every: number;
}) => {
  const { hub, threads } = start(floor);
  const { steps, tick: step } = NUMBERS;
  const tick = steps * step;
  const keepers = new Map<string, ReturnType<typeof keep<Sample>>>();
  const last = new Map<string, Saved>();
  const stations = new Map<
    string,
    { revision?: number; station: Parameters<typeof goal>[0]['station'] }
  >();

  for (let count = 0; count * tick < seconds; count += 1) {
    const before = [...threads].map(([id, { link, station }]) => {
      const saved = last.get(id) ?? link.save({ worlds: false });
      const known = stations.get(id);
      const picture =
        known && known.revision === saved.plan?.revision
          ? known.station
          : station.save({ worlds: false });

      stations.set(id, { revision: saved.plan?.revision, station: picture });

      const aim = goal({ ...saved, station: picture });

      return { id, link, saved, goal: aim, reading: link.read(aim.case) };
    });

    hub.tick(steps);
    before.forEach(({ id, link, saved, ...read }) => {
      const now = link.save({ worlds: false });
      const keeper =
        keepers.get(id) ??
        keep<Sample>({
          window: Math.round(window / tick),
          every: Math.round(every / tick),
        });

      keepers.set(id, keeper);
      last.set(id, now);
      keeper.add({
        sample: { ...read, drive: saved.drive, next: now.drive, tick: count },
        event: happened(saved, now),
      });
    });
  }

  hub.close();

  return [...keepers.values()].flatMap(({ kept }) => {
    return kept();
  });
};

export { play };
