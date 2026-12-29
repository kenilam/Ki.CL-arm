import * as arm from 'arm/model/arm';
import { HOUSING } from 'arm/model/housing';
import { MARGIN } from 'arm/model/body/constants';
import * as chain from 'arm/model/description/chain';
import { turn } from 'arm/model/description/chain/matrix';
import { ceiling, HOME, LINK } from 'arm/model/kinematics';
import { LINE, RANGE } from 'arm/controller/constants';
import { DIRECTIONS } from 'arm/controller/world/fan';
import { DRIFT, GROUPS, SHIFT, STROKE, TICK } from 'arm/physics/constants';
import { MANUAL } from 'arm/station/constants';

import {
  BAND,
  FLAT,
  HEIGHTS,
  LIFT,
  OFFSET,
  PROGRESS,
  STEPS,
  VALVE,
} from './constants';

const { reach, tool } = arm.MODEL;
const posed = { description: arm.MODEL, values: arm.values(HOME) };
const held = chain.frames(posed)[tool.link];
const scale = ceiling({ x: reach.min, z: 0 });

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
  /** The pad's top speeds in metres per second, the rules arm's own (D273): `fast` as it works and `manual` after a stop, until the pad is `lift` metres from where the slow start began (D368). */
  speed: { fast: LINE.fast, manual: MANUAL, lift: LIFT },
  /** How the judge ends a job (D275): `drift`, how near its spot a case, or the pad its rest pose, counts as there; `shift`, how little a case or the pad moves in a tick to count as still; `clear`, how far the pad is from a case it set down; and `progress`, when no progress or the time fails it (D293, D294, D295). */
  judge: { drift: DRIFT, shift: SHIFT, clear: MARGIN, progress: PROGRESS },
  /** The pad at the rest pose, its point and the directions its face points and runs across (D295). */
  rest: {
    at: chain.pad(posed),
    normal: chain.toArm(turn({ matrix: held, direction: tool.normal })),
    across: chain.toArm(turn({ matrix: held, direction: tool.across })),
  },
  /** The heights' rays: each starts at the pad's highest reach in any pose, every link straight up, and its height is divided by the pad's highest reach hand down (D280); they stand in rows over the disc the pad can reach hand down, fixed to the base (D272). */
  /** What the observation divides by (D268, D299): places by the pad's highest reach hand down, which divides the heights too, sizes by the housing's long side, distances by the sensors' range, the case's offset from its spot by `offset` (D384); and how much of a direction laid flat gives it a heading (D298). */
  observation: {
    place: scale,
    size: 2 * HOUSING.half[0],
    range: RANGE,
    flat: FLAT,
    offset: OFFSET,
  },
  heights: {
    start: LINK.base + LINK.upper + LINK.fore + LINK.hand,
    scale,
    radius: LINK.upper + LINK.fore - reach.slack,
    step: HEIGHTS.step,
    offset: HEIGHTS.step / 4,
  },
  /** The geom groups the rays go by: the heights leave out the arm's, and the sensors see only the obstacles' and the walkers' (D268). */
  groups: GROUPS,
  /** Each sensor's site, in the order the observation reads them, and the directions of its fan of rays in the site's own frame. */
  sensors: {
    sites: arm.MODEL.sensors.map(({ id }) => {
      return id;
    }),
    directions: DIRECTIONS,
  },
};

export { NUMBERS };
