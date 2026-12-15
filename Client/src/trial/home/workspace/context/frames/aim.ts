import type { Point } from 'arm/trial/home/workspace/context/kinematics';

import { add } from './add';
import type { Frame } from './types';

const aim = (frame: Frame, [x, y, z]: [number, number, number]): Point => {
  return add(
    add({ x: frame.x.x * x, y: frame.x.y * x, z: frame.x.z * x }, frame.y, y),
    frame.z,
    z
  );
};

export { aim };
