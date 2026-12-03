import type { Joints, Point } from 'arm/protocol';
import * as arm from 'arm/model/arm';
import * as chain from 'arm/model/description/chain';

/** Where the suction pad is for a set of joint angles. */
const forward = (joints: Joints): Point => {
  return chain.pad({ description: arm.MODEL, values: arm.values(joints) });
};

export { forward };
