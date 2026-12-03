import { create } from '@bufbuild/protobuf';
import type { Instruction } from 'arm/protocol/plan';
import * as Pb from './gen/kicl/arm/v1/arm_pb';

import { EASE } from './constants';
import { named } from './named';
import { pose } from './pose';

const readInstruction = ({ do: one }: Pb.Instruction): Instruction => {
  switch (one.case) {
    case 'move':
      return {
        do: 'move',
        to: pose(one.value.to ?? create(Pb.PoseSchema)),
        ease: named(EASE, one.value.ease, 'ease'),
      };
    case 'pick':
    case 'place':
      return { do: one.case, case: one.value.caseId };
    case 'wait':
      return { do: 'wait', seconds: one.value.seconds };
    case 'gate':
      return { do: 'gate', id: one.value.id };
    default:
      throw new Error('An instruction on the wire does nothing');
  }
};

export { readInstruction };
