import { create } from '@bufbuild/protobuf';
import type { Command } from 'arm/protocol/commands';
import * as Pb from './gen/kicl/arm/v1/arm_pb';

import { joints } from './joints';
import { readPlan } from './read-plan';

const readCommand = ({ arm, type }: Pb.Command): Command => {
  switch (type.case) {
    case 'load':
      return { type: 'load', arm, plan: readPlan(type.value) };
    case 'open':
      return { type: 'open', arm, gate: type.value.gate };
    case 'seed':
      return {
        type: 'seed',
        arm,
        joints: joints(type.value.joints ?? create(Pb.JointsSchema)),
        holding: type.value.holding ?? null,
      };
    case 'hold':
    case 'resume':
    case 'stop':
    case 'reset':
      return { type: type.case, arm };
    default:
      throw new Error('A command on the wire asks nothing');
  }
};

export { readCommand };
