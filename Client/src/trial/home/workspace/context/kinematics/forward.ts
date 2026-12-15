import { LINK } from 'arm/trial/home/workspace/context/arm';

import type { Joints, Point } from './types';

const forward = ({ yaw, shoulder, elbow, wrist }: Joints): Point => {
  const fore = shoulder - elbow;
  const hand = fore + wrist;
  const radius =
    LINK.upper * Math.cos(shoulder) +
    LINK.fore * Math.cos(fore) +
    LINK.hand * Math.cos(hand);

  return {
    x: radius * Math.sin(yaw),
    y:
      LINK.base +
      LINK.upper * Math.sin(shoulder) +
      LINK.fore * Math.sin(fore) +
      LINK.hand * Math.sin(hand),
    z: radius * Math.cos(yaw),
  };
};

export { forward };
