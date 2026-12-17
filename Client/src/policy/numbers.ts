import * as arm from 'arm/model/arm';
import { TICK } from 'arm/physics/constants';

import { STEPS } from './constants';

/** Every number the policy's parts use, which `make reference` writes for the Python mirror as `training/arm/numbers.json` (D276). */
const NUMBERS = {
  tick: TICK,
  steps: STEPS,
  joints: arm.MODEL.joints,
  tool: arm.MODEL.tool,
};

export { NUMBERS };
