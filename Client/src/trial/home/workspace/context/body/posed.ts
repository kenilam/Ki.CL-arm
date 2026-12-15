import type { Joints } from 'arm/trial/home/workspace/context/kinematics';
import type { Solid } from 'arm/trial/home/workspace/context/solid';

import { meets } from './meets';
import { near } from './near';
import { shape } from './shape';
import { touches } from './touches';
import type { Carried } from './types';

const posed = (
  joints: Joints,
  carried: Carried | undefined,
  solids: Solid[],
  margin: number
) => {
  const posture = shape(joints, carried);
  const { capsules, gripper, load, pad, top } = posture;

  const meet = (solid: Solid) => {
    return (
      capsules.some((capsule) => {
        return touches(capsule, solid, margin);
      }) ||
      meets(gripper, pad.y, top, solid, margin) ||
      (!!load &&
        !!carried &&
        meets(load, pad.y - carried.size[1], pad.y, solid, margin))
    );
  };

  return { meet, near: near(posture, carried, solids, margin) };
};

export { posed };
