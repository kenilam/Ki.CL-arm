import { LINK, SIDE } from 'arm/trial/home/workspace/context/arm';
import { frames, place } from 'arm/trial/home/workspace/context/frames';
import type { Joints } from 'arm/trial/home/workspace/context/kinematics';

import type { Capsule } from './types';

const links = (joints: Joints): Capsule[] => {
  const { fore, upper } = frames(joints);

  return [
    {
      from: place(upper, [SIDE, 0, 0]),
      to: place(upper, [SIDE, 0, LINK.upper]),
      radius: 0.13,
    },
    { from: place(fore, [0, 0.03, -0.3]), to: fore.origin, radius: 0.15 },
    { from: fore.origin, to: place(fore, [0, 0, LINK.fore]), radius: 0.11 },
  ];
};

export { links };
