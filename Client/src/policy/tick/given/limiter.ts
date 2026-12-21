import { JOINTS } from 'arm/policy/joints';
import type { Reading } from 'arm/policy/reading';
import type { Carried } from 'arm/policy/tick/types';

import { hold } from './hold';

const limiter = ({
  reading,
  numbers,
  carried,
}: {
  reading: Reading;
  numbers: number[];
  carried: Carried;
}) => {
  return {
    action: hold(numbers).slice(0, JOINTS.length),
    target: carried.target,
    change: carried.change,
    joints: reading.joints,
    slow: carried.slow !== null,
  };
};

export { limiter };
