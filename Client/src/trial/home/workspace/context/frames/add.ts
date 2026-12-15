import type { Point } from 'arm/trial/home/workspace/context/kinematics';

const add = (a: Point, b: Point, scale = 1): Point => {
  return {
    x: a.x + b.x * scale,
    y: a.y + b.y * scale,
    z: a.z + b.z * scale,
  };
};

export { add };
