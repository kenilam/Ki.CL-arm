import type { Point } from 'arm/trial/home/workspace/context/kinematics';

const around = ({ x, z }: Pick<Point, 'x' | 'z'>) => {
  return Math.atan2(x, z);
};

export { around };
