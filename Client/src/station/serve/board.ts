import type { Board, Target } from 'arm/hub/board';
import type { Event } from 'arm/station/events';

/**
 * The board as the hub hands it to one arm for one tick: the pallets on its
 * cell's slots. What the arm claims and puts back is said to the hub, which
 * writes its own board; no other arm works these pallets (D171).
 */
const board = (targets: Target[]) => {
  const said: Event[] = [];
  const read: Board = {
    targets: () => {
      return targets;
    },
    claim: (id, arm) => {
      const target = targets.find((one) => {
        return one.id === id;
      });

      if (!target || target.claimed) {
        return null;
      }

      target.claimed = arm;
      said.push({ type: 'claim', target: id });

      return target;
    },
    release: (id, cases, queue) => {
      said.push({ type: 'release', target: id, cases, queue });
    },
  };

  return { board: read, said };
};

export { board };
