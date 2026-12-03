import type { Box, Joints } from 'arm/protocol';
import * as capsules from 'arm/model/capsules';

import { MARGIN } from './constants';
import { touches } from './touches';

/**
 * Which of `solids` the arm's links come within `margin` of at `joints`,
 * leaving out the gripper: it's meant to touch the case it picks, and its
 * neighbours, but the links reaching over a stack mustn't touch any case.
 */
const grazes = (joints: Joints, solids: Box[], margin = MARGIN) => {
  const shapes = capsules.posed(joints);

  return solids.filter((solid) => {
    return shapes.some((capsule) => {
      return touches(capsule, solid, margin);
    });
  });
};

export { grazes };
