import { create } from '@bufbuild/protobuf';
import type { Instruction } from 'arm/protocol/plan';
import * as Pb from './gen/kicl/arm/v1/arm_pb';

import { EASE } from './constants';

const instruction = (one: Instruction): Pb.Instruction => {
  switch (one.do) {
    case 'move':
      return create(Pb.InstructionSchema, {
        do: { case: 'move', value: { to: one.to, ease: EASE[one.ease] } },
      });
    case 'pick':
    case 'place':
      return create(Pb.InstructionSchema, {
        do: { case: one.do, value: { caseId: one.case } },
      });
    case 'wait':
      return create(Pb.InstructionSchema, {
        do: { case: 'wait', value: { seconds: one.seconds } },
      });
    case 'gate':
      return create(Pb.InstructionSchema, {
        do: { case: 'gate', value: { id: one.id } },
      });
  }
};

export { instruction };
