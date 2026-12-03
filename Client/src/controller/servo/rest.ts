import type { Joints } from 'arm/protocol';

import { ZERO } from './constants';
import type { Drive } from './types';

/** Motors at rest at `joints`. */
const rest = (joints: Joints): Drive => {
  return {
    joints,
    velocity: ZERO,
    goal: null,
  };
};

export { rest };
