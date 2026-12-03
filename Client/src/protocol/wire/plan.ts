import { create } from '@bufbuild/protobuf';
import type { Plan } from 'arm/protocol/plan';
import * as Pb from './gen/kicl/arm/v1/arm_pb';

import { instruction } from './instruction';

const plan = (one: Plan): Pb.Plan => {
  return create(Pb.PlanSchema, {
    arm: one.arm,
    revision: one.revision,
    holding: one.holding ?? undefined,
    known: one.known,
    instructions: one.instructions.map(instruction),
  });
};

export { plan };
