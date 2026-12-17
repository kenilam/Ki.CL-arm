import type { Joints } from 'arm/protocol';
import * as arm from 'arm/model/arm';

/** Each joint's speed and acceleration caps, from the model (D279). The vacuum has no inertia. */
const limits = (name: keyof Joints) => {
  if (name === 'grip') {
    return { speed: arm.MODEL.tool.draw, accel: Infinity };
  }

  const { velocity, acceleration } = arm.MODEL.joints.find((joint) => {
    return joint.name === name;
  })!.limit!;

  return { speed: velocity, accel: acceleration };
};

export { limits };
