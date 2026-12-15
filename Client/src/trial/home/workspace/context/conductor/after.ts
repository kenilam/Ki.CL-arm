import type { Move } from 'arm/trial/home/workspace/context/planner';
import type { Case, World } from 'arm/trial/home/workspace/context/spec';
import { place, remove } from 'arm/trial/home/workspace/context/world';

const after = (cell: World, move: Move, own: Case) => {
  const lifted = remove(cell, move.id);

  return move.to === 'belt'
    ? lifted
    : place(
        { ...lifted, cases: { ...lifted.cases, [move.id]: own } },
        move.id,
        move.at,
        move.turned
      );
};

export { after };
