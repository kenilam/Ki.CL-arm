import type { Point } from 'arm/protocol';
import { inside } from 'arm/model/kinematics';

import { BACK } from './constants';

/** `point` pulled `BACK` metres in toward the turret, as far as the pad can go. */
const inward = (point: Point): Point => {
  const radius = Math.hypot(point.x, point.z);
  const share = Math.max(0, radius - BACK) / (radius || 1);

  return inside({ x: point.x * share, y: point.y, z: point.z * share });
};

export { inward };
