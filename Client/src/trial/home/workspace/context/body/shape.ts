import { GRIPPER, LINK } from 'arm/trial/home/workspace/context/arm';
import {
  bearing,
  forward,
  type Joints,
  turn,
} from 'arm/trial/home/workspace/context/kinematics';

import { links } from './links';
import type { Rect } from './rect';
import type { Carried } from './types';

const shape = (joints: Joints, carried: Carried | undefined) => {
  const pad = forward(joints);
  const facing = bearing(joints);
  const capsules = links(joints);

  const gripper: Rect = {
    x: pad.x,
    z: pad.z,
    half: [GRIPPER.width / 2 + 0.01, GRIPPER.depth / 2 + 0.01],
    yaw: facing,
  };
  const top = pad.y + LINK.hand - 0.08;

  const shift = carried && turn(carried.offset, facing);
  const load: Rect | undefined = carried &&
    shift && {
      x: pad.x + shift.x,
      z: pad.z + shift.z,
      half: [carried.size[0] / 2, carried.size[2] / 2],
      yaw: facing + carried.yaw,
    };

  return { capsules, gripper, load, pad, top };
};

export { shape };
