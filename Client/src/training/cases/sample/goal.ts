import type { Saved } from 'arm/controller/state';
import type { Goal } from 'arm/policy';
import type { Thread } from 'arm/station/serve';
import { place } from 'arm/station/world';

/** The goal the rules arm works toward, from the plan under way: the case it holds or picks next, where the station's job sets that case down, as its picture will hold it (D292), and the obstacles the plan knows of (D275). */
const goal = ({
  plan,
  step,
  holding,
  cell,
}: Pick<Saved, 'plan' | 'step' | 'holding'> & {
  cell: Pick<ReturnType<Thread['station']['save']>, 'job' | 'cases'>;
}): Goal => {
  const picked = plan?.instructions.slice(step).find((instruction) => {
    return instruction.do === 'pick';
  });
  const id = holding ?? (picked?.do === 'pick' ? picked.case : null);

  if (id === null) {
    return { stage: 'rest', case: null, spot: null, known: plan?.known ?? [] };
  }

  const move = cell.job?.moves.find((one) => {
    return one.id === id;
  });
  const set =
    move && cell.cases[id]
      ? place({ cases: cell.cases }, id, move.at, move.facing).cases[id]
      : null;

  return {
    stage: holding === null ? 'case' : 'carrying',
    case: id,
    spot: set ? { at: set.at, size: set.size, yaw: set.yaw } : null,
    known: plan?.known ?? [],
  };
};

export { goal };
