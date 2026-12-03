import { create } from '@bufbuild/protobuf';
import type { Command } from 'arm/protocol/commands';
import * as Pb from './gen/kicl/arm/v1/arm_pb';

import { plan } from './plan';

const command = (one: Command): Pb.Command => {
  switch (one.type) {
    case 'load':
      return create(Pb.CommandSchema, {
        arm: one.arm,
        type: { case: 'load', value: plan(one.plan) },
      });
    case 'open':
      return create(Pb.CommandSchema, {
        arm: one.arm,
        type: { case: 'open', value: { gate: one.gate } },
      });
    case 'seed':
      return create(Pb.CommandSchema, {
        arm: one.arm,
        type: {
          case: 'seed',
          value: { joints: one.joints, holding: one.holding ?? undefined },
        },
      });
    default:
      return create(Pb.CommandSchema, {
        arm: one.arm,
        type: { case: one.type, value: {} },
      });
  }
};

export { command };
