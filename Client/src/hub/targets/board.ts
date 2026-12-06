import type { Board, Target } from 'arm/hub/board';

/** The board over `targets`: the arms read it, claim a pallet, and put back what they leave. */
const board = (targets: Map<string, Target>): Board => {
  return {
    targets: () => {
      return [...targets.values()];
    },
    claim: (id, arm) => {
      const target = targets.get(id);

      if (!target || target.claimed) {
        return null;
      }

      target.claimed = arm;

      return target;
    },
    release: (id, cases, queue) => {
      const target = targets.get(id);

      if (target?.leaving) {
        targets.delete(id);

        return;
      }

      if (target) {
        target.claimed = null;
        target.cases = cases;
        target.queue = queue;
      }
    },
  };
};

export { board };
