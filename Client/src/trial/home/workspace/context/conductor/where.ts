import type { Point } from 'arm/trial/home/workspace/context/kinematics';
import { CONVEYOR } from 'arm/trial/home/workspace/context/layout';
import type { Place } from 'arm/trial/home/workspace/context/spec';

const where = (point: Point): Place => {
  return Math.abs(point.x - CONVEYOR.x) < CONVEYOR.width
    ? 'belt'
    : point.z > 1
      ? 'buffer'
      : 'pallet';
};

export { where };
