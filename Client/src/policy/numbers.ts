import * as arm from 'arm/model/arm';
import { HOUSING } from 'arm/model/housing';
import { ceiling, LINK } from 'arm/model/kinematics';
import { LINE } from 'arm/controller/constants';
import { STROKE, TICK } from 'arm/physics/constants';
import { MANUAL } from 'arm/station/constants';

import { BAND, HEIGHTS, STEPS, VALVE } from './constants';

const { reach } = arm.MODEL;

/** Every number the policy's parts use, which `make reference` writes for the Python mirror as `training/arm/numbers.json` (D276). */
const NUMBERS = {
  tick: TICK,
  steps: STEPS,
  joints: arm.MODEL.joints,
  tool: arm.MODEL.tool,
  housing: HOUSING,
  stroke: STROKE,
  valve: VALVE,
  band: BAND,
  /** The pad's top speeds in metres per second, the rules arm's own (D273): `fast` as it works and `manual` after a stop. */
  speed: { fast: LINE.fast, manual: MANUAL },
  /** The heights' rays: each starts at the pad's highest reach in any pose, every link straight up, and its height is divided by the pad's highest reach hand down (D280); they stand in rows over the disc the pad can reach hand down, fixed to the base (D272). */
  heights: {
    start: LINK.base + LINK.upper + LINK.fore + LINK.hand,
    scale: ceiling({ x: reach.min, z: 0 }),
    radius: LINK.upper + LINK.fore - reach.slack,
    step: HEIGHTS.step,
    offset: HEIGHTS.step / 4,
  },
};

export { NUMBERS };
