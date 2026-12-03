import type { Plan } from 'arm/protocol/plan';
import * as Pb from './gen/kicl/arm/v1/arm_pb';

import { readInstruction } from './read-instruction';

const readPlan = (one: Pb.Plan): Plan => {
  return {
    arm: one.arm,
    revision: one.revision,
    holding: one.holding ?? null,
    known: one.known,
    instructions: one.instructions.map(readInstruction),
  };
};

export { readPlan };
