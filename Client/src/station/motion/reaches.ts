import type { Point } from 'arm/protocol';
import { solve } from 'arm/model/kinematics';

/** Whether the pad can reach `point` facing `facing`. */
const reaches = (point: Point, facing: number) => {
  return solve(point, 0, facing) !== null;
};

export { reaches };
