import type { Saved } from 'arm/controller/state';
import type { Goal } from 'arm/policy';
import type { Thread } from 'arm/station/serve';

import { goal } from 'arm/training/goal';

import { follow } from './difficulty';
import { take } from './take';
import type { Cell } from './types';

type Station = Parameters<typeof goal>[0]['station'];

/** Watches one arm of a floor played headless: each tick it follows the rules arm on the arm's newest cell (D314) and, while `taking`, gives a new cell when the goal its station gives it changes to a new case or to rest (D303). */
const watch = ({
  thread,
  origin,
}: {
  thread: Thread;
  origin: Omit<Cell['origin'], 'time'>;
}) => {
  let known: { revision?: number; station: Station } | null = null;
  let aim: Goal | null = null;
  let held: string | null = null;
  let newest: Cell | null = null;

  return ({
    saved,
    time,
    taking,
  }: {
    saved: Saved;
    time: number;
    taking: boolean;
  }) => {
    if (newest) {
      follow({ cell: newest, saved, held, time });
    }

    held = saved.holding;

    if (!taking) {
      return null;
    }

    const station =
      known && known.revision === saved.plan?.revision
        ? known.station
        : thread.station.save({ worlds: false });
    const was = aim;

    known = { revision: saved.plan?.revision, station };
    aim = goal({ ...saved, station });

    if (!was || was.case === aim.case) {
      return null;
    }

    newest = take({ thread, goal: aim, origin: { ...origin, time } });

    return newest;
  };
};

export { watch };
