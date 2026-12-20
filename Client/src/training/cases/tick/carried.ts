import * as arm from 'arm/model/arm';
import { begin, type Carried } from 'arm/policy';
import { SECONDS } from 'arm/policy/joints';
import { drawn } from 'arm/training/cases/drawn';
import type { Sample } from 'arm/training/cases/sample';
import { CASES } from 'arm/training/constants';

import { DRAW } from './numbers';

const carried = ({ reading, goal, drive }: Sample): Carried => {
  if (Math.random() < CASES.chains.fresh) {
    return begin(reading);
  }

  const open = reading.vacuum > 0;

  return {
    judged: drawn({ reading, goal, open, event: null }),
    target: arm.values(drive.joints),
    change: arm.values(drive.velocity).map((speed) => {
      return speed * SECONDS;
    }),
    open,
    event: null,
    vacuum: Math.min(Math.max((drive.velocity.grip * SECONDS) / DRAW, -1), 1),
  };
};

export { carried };
