import type { Point } from 'arm/protocol';

/** The arm's heading round its base for a pad position. */
const around = ({ x, z }: Pick<Point, 'x' | 'z'>) => {
  return Math.atan2(x, z);
};

export { around };
