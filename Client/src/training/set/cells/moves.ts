import type { Saved } from 'arm/controller/state';
import type { Ease } from 'arm/protocol';

/** Whether the rules arm starts a move of a new kind on a tick (D376): the instruction under way, by its plan's revision and its place, changed since the tick before, and it's a move whose ease differs from the last move's. */
const moves = () => {
  let under: string | null = null;
  let kind: Ease | null = null;

  return ({ plan, step }: Pick<Saved, 'plan' | 'step'>) => {
    const was = under;
    const instruction = plan?.instructions[step];

    under = plan ? `${plan.revision} ${step}` : null;

    if (under === was || instruction?.do !== 'move') {
      return false;
    }

    const last = kind;

    kind = instruction.ease;

    return kind !== last;
  };
};

export { moves };
