import { centre } from './centre';
import { STEPS } from './constants';
import type { Side } from './types';

/** The heading from a cell's centre out through a side, in radians from +x toward +z. */
const heading = (side: Side) => {
  const from = centre({ q: 0, r: 0 });
  const to = centre(STEPS[side]);

  return Math.atan2(to.z - from.z, to.x - from.x);
};

export { heading };
