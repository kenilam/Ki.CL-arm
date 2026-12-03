import type { Joints } from 'arm/protocol';
import { SETTLED } from 'arm/controller/constants';

import { NAMES } from './constants';
import { gap } from './gap';

/** Whether every joint is at its goal, to within `within` radians. */
const settled = (joints: Joints, goal: Joints, within = SETTLED) => {
  return NAMES.every((name) => {
    return Math.abs(gap(name, joints[name], goal[name])) < within;
  });
};

export { settled };
