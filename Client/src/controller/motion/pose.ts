import type { Pose } from 'arm/protocol';

import type { Segment } from './types';

/** Where the pad is sent this step: along the line, turning as it goes. */
const pose = ({ from, to, length, travelled, turn }: Segment): Pose => {
  const share = length ? travelled / length : 1;

  return {
    at: {
      x: from.at.x + (to.at.x - from.at.x) * share,
      y: from.at.y + (to.at.y - from.at.y) * share,
      z: from.at.z + (to.at.z - from.at.z) * share,
    },
    facing: from.facing + turn * share,
  };
};

export { pose };
