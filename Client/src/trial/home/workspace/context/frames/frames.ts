import { LINK } from 'arm/trial/home/workspace/context/arm';
import type { Joints } from 'arm/trial/home/workspace/context/kinematics';

import { add } from './add';
import { pitched } from './pitched';
import type { Frame } from './types';

/**
 * Every link's frame for a set of joint angles, matching the groups in
 * `arm/index.tsx`. Collision checks and the sensors read these rather than
 * the scene, so a pose can be tested before the arm is ever sent there.
 */
const frames = (joints: Joints) => {
  const out = { x: Math.sin(joints.yaw), y: 0, z: Math.cos(joints.yaw) };
  const across = { x: Math.cos(joints.yaw), y: 0, z: -Math.sin(joints.yaw) };
  const turret: Frame = {
    origin: { x: 0, y: 0, z: 0 },
    x: across,
    y: { x: 0, y: 1, z: 0 },
    z: out,
  };

  const upper = pitched(
    { x: 0, y: LINK.base, z: 0 },
    across,
    out,
    joints.shoulder
  );
  const fore = pitched(
    add(upper.origin, upper.z, LINK.upper),
    across,
    out,
    joints.shoulder - joints.elbow
  );
  const wrist = pitched(
    add(fore.origin, fore.z, LINK.fore),
    across,
    out,
    joints.shoulder - joints.elbow + joints.wrist
  );

  // The gripper turns about the wrist's z by `-roll`, as `gripper.tsx` does.
  const cos = Math.cos(-joints.roll);
  const sin = Math.sin(-joints.roll);
  const gripper: Frame = {
    origin: wrist.origin,
    x: add(
      { x: wrist.x.x * cos, y: wrist.x.y * cos, z: wrist.x.z * cos },
      wrist.y,
      sin
    ),
    y: add(
      { x: wrist.y.x * cos, y: wrist.y.y * cos, z: wrist.y.z * cos },
      wrist.x,
      -sin
    ),
    z: wrist.z,
  };

  return { fore, gripper, turret, upper, wrist };
};

export { frames };
