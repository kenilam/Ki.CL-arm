import type { Point } from 'arm/trial/home/workspace/context/kinematics';

import { add } from './add';
import type { Frame } from './types';

const place = (frame: Frame, [x, y, z]: [number, number, number]): Point => {
  return add(add(add(frame.origin, frame.x, x), frame.y, y), frame.z, z);
};

export { place };
