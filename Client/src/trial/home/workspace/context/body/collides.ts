import type { Joints } from 'arm/trial/home/workspace/context/kinematics';
import type { Solid } from 'arm/trial/home/workspace/context/solid';

import { MARGIN } from './constants';
import { posed } from './posed';
import type { Carried } from './types';

/**
 * Whether the arm, posed at `joints` and carrying `carried`, would come
 * within `margin` of any of `solids`. The upper arm, the elbow housing and
 * the forearm are capsules; the gripper and the case under it are upright
 * boxes turned with the pad, since the hand always points straight down.
 */
const collides = (
  joints: Joints,
  carried: Carried | undefined,
  solids: Solid[],
  margin = MARGIN
) => {
  if (!solids.length) {
    return false;
  }

  const { meet, near } = posed(joints, carried, solids, margin);

  return near.some(meet);
};

export { collides };
