import type { Saved } from 'arm/controller/state';
import { NUMBERS } from 'arm/policy';

import { passing } from './difficulty';
import type { Cell } from './types';

/** How many 32 ms records make the whole of the time the judge gives a job. */
const RECORDS = Math.round(
  NUMBERS.judge.progress.late / (NUMBERS.steps * NUMBERS.tick)
);

/** Gives each of `arm`'s open cells what moves by itself round it as `saved` has it, and closes a cell once it has that for the whole of the judge's time, counting what came into reach (D303, D312, D313). */
const record = ({
  open,
  arm,
  saved: { others, walking },
}: {
  open: Set<Cell>;
  arm: string;
  saved: Pick<Saved, 'others' | 'walking'>;
}) => {
  open.forEach((cell) => {
    if (cell.origin.arm !== arm) {
      return;
    }

    cell.moving.push({ others, walkers: walking });

    if (cell.moving.length < RECORDS) {
      return;
    }

    const came = passing(cell.moving);

    cell.difficulty.within.others = came.others;
    cell.difficulty.walkers = came.walkers;
    open.delete(cell);
  });
};

export { record };
