import type { Arm } from 'arm/controller/state';
import type { Goal } from 'arm/policy';
import type { Instruction } from 'arm/protocol';

type Given = Extract<Instruction, { do: 'take' | 'set' }>;

/** The goal as the policy reads it, from the instruction under way and the obstacles its plan knew of (D275). */
const goal = ({ holding, plan }: Arm, { case: id, spot }: Given): Goal => {
  return {
    stage: holding === null ? 'case' : 'carrying',
    case: id,
    spot,
    known: plan?.known ?? [],
  };
};

export { goal };
export type { Given };
