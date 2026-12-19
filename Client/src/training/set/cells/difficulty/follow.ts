import type { Saved } from 'arm/controller/state';
import { NUMBERS } from 'arm/policy';

import type { Cell } from 'arm/training/set/cells/types';

const { judge, rest } = NUMBERS;

/** Whether the plan in `saved` is done with the pad last sent within the judge's reach of its rest point (D295). */
const rested = ({ plan, step, setpoint: { at } }: Saved) => {
  const off = Math.hypot(at.x - rest.at.x, at.y - rest.at.y, at.z - rest.at.z);

  return (
    plan !== null &&
    step >= plan.instructions.length &&
    off <= judge.drift.distance
  );
};

/** Follows the rules arm on `cell`, its arm's newest, at floor time `time`, within the judge's time (D314): it stopped once it's held, and it took until it let go of the goal's case, which it held a tick before if `held` names it, or its plan ended at rest. */
const follow = ({
  cell: { origin, goal, difficulty },
  saved,
  held,
  time,
}: {
  cell: Cell;
  saved: Saved;
  held: string | null;
  time: number;
}) => {
  const { rules } = difficulty;
  const took = time - origin.time;

  if (rules.took !== null || took > judge.progress.late) {
    return;
  }

  if (saved.stopping !== null || saved.state === 'held') {
    rules.stopped = true;
  }

  const done =
    goal.case === null
      ? rested(saved)
      : held === goal.case && saved.holding !== goal.case;

  rules.took = done ? took : null;
};

export { follow };
