import type { Saved } from 'arm/controller/state';
import { type Goal, NUMBERS } from 'arm/policy';
import type { Thread } from 'arm/station/serve';

import { aiming } from './aiming';
import { follow } from './difficulty';
import { grips } from './grips';
import { steps } from './steps';
import { take } from './take';
import type { Cell } from './types';

const { late } = NUMBERS.judge.progress;

/** Watches one arm of a floor played headless (D303, D376): each tick it follows the rules arm on every cell still within the judge's time (D314); while `taking`, a goal changed to a new case or to rest starts a job with a cell, and each move of a new kind the rules arm starts toward that goal gives one more, and so does each start near its set-down (D418), until the goal changes or the judge's time from the goal's start runs out. */
const watch = ({
  thread,
  origin,
  marks,
}: {
  thread: Thread;
  origin: Omit<Cell['origin'], 'time'>;
  marks: number[];
}) => {
  const aimed = aiming(thread);
  const stepped = steps({ thread, marks });
  const gripped = grips(thread);
  let aim: Goal | null = null;
  let start: number | null = null;
  let followed: Cell[] = [];

  return ({
    saved,
    time,
    taking,
  }: {
    saved: Saved;
    time: number;
    taking: boolean;
  }) => {
    const { held, picked } = gripped(saved.holding);

    followed = followed.filter((cell) => {
      follow({ cell, saved, held, time });

      return time - cell.origin.time <= late;
    });

    if (!taking && start === null) {
      return [];
    }

    const before = aim;

    aim = aimed(saved);

    const changed = before !== null && before.case !== aim.case;
    const step = stepped({ saved, goal: aim });

    start = changed || (start !== null && time - start > late) ? null : start;
    start = changed && taking ? time : start;

    if (start === null || (start !== time && !step)) {
      return [];
    }

    const cell = take({
      thread,
      goal: aim,
      origin: { ...origin, time },
      start,
      picked: aim.case !== null && saved.holding === aim.case ? picked : null,
    });

    followed.push(cell);

    return [cell];
  };
};

export { watch };
