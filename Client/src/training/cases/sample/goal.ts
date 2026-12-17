import type { Saved } from 'arm/controller/state';
import type { Goal } from 'arm/policy';

/** The goal the rules arm works toward, from the plan under way: the case it holds or picks next, and the pad's pose where the plan lets that case go. */
const goal = ({
  plan,
  step,
  holding,
}: Pick<Saved, 'plan' | 'step' | 'holding'>): Goal => {
  const ahead = plan?.instructions.slice(step) ?? [];
  const picked = ahead.find((instruction) => {
    return instruction.do === 'pick';
  });
  const id = holding ?? (picked?.do === 'pick' ? picked.case : null);

  if (id === null) {
    return { stage: 'rest', case: null, spot: null };
  }

  const placed = ahead.findIndex((instruction) => {
    return instruction.do === 'place' && instruction.case === id;
  });
  const set = ahead.slice(0, Math.max(placed, 0)).findLast((instruction) => {
    return instruction.do === 'move';
  });

  return {
    stage: holding === null ? 'case' : 'carrying',
    case: id,
    spot: placed >= 0 && set?.do === 'move' ? set.to : null,
  };
};

export { goal };
