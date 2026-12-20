import type { Goal } from 'arm/policy/goal';
import type { Reading } from 'arm/policy/reading';
import type { Carried } from 'arm/policy/tick/types';

const judge = ({
  reading,
  goal,
  carried,
}: {
  reading: Reading;
  goal: Goal;
  carried: Carried;
}) => {
  return {
    reading,
    goal,
    open: carried.open,
    event: carried.event,
    judged: carried.judged,
  };
};

export { judge };
