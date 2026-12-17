import type { Saved } from 'arm/controller/state';
import type { Floor } from 'arm/hub';
import { NUMBERS } from 'arm/policy';

import { goal } from './goal';
import { happened } from './happened';
import { keep } from './keep';
import { start } from './start';
import type { Sample } from './types';

/** Plays `floor` headless for `seconds` of floor time, reading each arm every 16 steps, and gives the records kept within `window` seconds of an event and one every `every` seconds of the rest (D283). */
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

  for (let at = 0; at < seconds; at += tick) {
    const before = [...threads].map(([id, { link }]) => {
      const saved = last.get(id) ?? link.save({ worlds: false });
      const aim = goal(saved);

      return { id, link, saved, goal: aim, reading: link.read(aim.case) };
    });

    hub.tick(steps);
    before.forEach(({ id, link, saved, goal: aim, reading }) => {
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
        sample: { reading, goal: aim, drive: saved.drive, next: now.drive },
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
