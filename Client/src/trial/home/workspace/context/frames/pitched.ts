import type { Point } from 'arm/trial/home/workspace/context/kinematics';

import { add } from './add';
import type { Frame } from './types';

/** A frame pitched by `angle` about its x, the way `rotation.x = -angle` does. */
const pitched = (
  origin: Point,
  across: Point,
  out: Point,
  angle: number
): Frame => {
  return {
    origin,
    x: across,
    y: add({ x: 0, y: Math.cos(angle), z: 0 }, out, -Math.sin(angle)),
    z: add({ x: 0, y: Math.sin(angle), z: 0 }, out, Math.cos(angle)),
  };
};

export { pitched };
