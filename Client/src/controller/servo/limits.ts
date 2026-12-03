import type { Joints } from 'arm/protocol';
import { ACCEL, SPEED } from 'arm/controller/constants';

/** Each joint's speed and acceleration caps. The vacuum has no inertia. */
const limits = (name: keyof Joints) => {
  return name === 'yaw'
    ? { speed: SPEED.yaw, accel: ACCEL.yaw }
    : name === 'grip'
      ? { speed: SPEED.grip, accel: Infinity }
      : { speed: SPEED.joint, accel: ACCEL.joint };
};

export { limits };
