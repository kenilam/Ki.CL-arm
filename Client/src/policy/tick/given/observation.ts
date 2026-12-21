import type { Goal } from 'arm/policy/goal';
import type { Reading } from 'arm/policy/reading';
import type { Carried } from 'arm/policy/tick/types';

const observation = ({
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
    slow: carried.slow !== null,
    last: { change: carried.change, vacuum: carried.vacuum },
  };
};

export { observation };
