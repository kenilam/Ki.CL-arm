import { LINK, REACH } from 'arm/trial/home/workspace/context/arm';

import { quarter } from './quarter';
import type { Joints, Point } from './types';

/**
 * Joint angles that put the suction pad on `target` with the hand pointing
 * straight down, elbow up, and the pad turned to `facing` when one is given.
 * A target out of reach is pulled back onto the edge of the workspace, so the
 * arm always has an answer.
 */
const solve = (target: Point, grip: number, facing?: number): Joints => {
  const yaw = Math.atan2(target.x, target.z);

  // The hand points down, so the wrist sits one hand length above the target.
  let radius = Math.max(Math.hypot(target.x, target.z), REACH.min);
  let height = Math.max(target.y, REACH.floor) + LINK.hand - LINK.base;

  const distance = Math.hypot(radius, height);
  const reach = LINK.upper + LINK.fore - REACH.slack;

  if (distance > reach) {
    radius *= reach / distance;
    height *= reach / distance;
  }

  const cosine =
    (radius ** 2 + height ** 2 - LINK.upper ** 2 - LINK.fore ** 2) /
    (2 * LINK.upper * LINK.fore);
  const elbow = Math.acos(Math.min(1, Math.max(-1, cosine)));
  const shoulder =
    Math.atan2(height, radius) +
    Math.atan2(
      LINK.fore * Math.sin(elbow),
      LINK.upper + LINK.fore * Math.cos(elbow)
    );

  return {
    yaw,
    shoulder,
    elbow,
    wrist: -Math.PI / 2 - shoulder + elbow,
    roll: facing === undefined ? 0 : quarter(facing - yaw),
    grip,
  };
};

export { solve };
