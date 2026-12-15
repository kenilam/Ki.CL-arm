import type { Joints } from 'arm/trial/home/workspace/context/kinematics';
import type { Solid } from 'arm/trial/home/workspace/context/solid';

import { MARGIN } from './constants';
import { links } from './links';
import { touches } from './touches';

/**
 * Which of `solids` the arm's links come within `margin` of at `joints`,
 * leaving out the gripper: it's meant to touch the case it picks, and its
 * neighbours, but the links reaching over a stack mustn't touch any case.
 */
const grazes = (joints: Joints, solids: Solid[], margin = MARGIN) => {
  const capsules = links(joints);

  return solids.filter((solid) => {
    return capsules.some((capsule) => {
      return touches(capsule, solid, margin);
    });
  });
};

export { grazes };
