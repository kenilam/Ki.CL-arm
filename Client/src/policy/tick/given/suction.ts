import { JOINTS } from 'arm/policy/joints';
import type { Reading } from 'arm/policy/reading';
import type { Carried } from 'arm/policy/tick/types';

import { hold } from './hold';

const suction = ({
  reading,
  numbers,
  carried,
}: {
  reading: Reading;
  numbers: number[];
  carried: Carried;
}) => {
  const [vacuum] = hold([numbers[JOINTS.length] + (carried.open ? 1 : -1)]);

  return {
    vacuum,
    open: carried.open,
    holding: reading.holding !== null,
    pad: reading.pad,
    goal: reading.goal,
  };
};

export { suction };
