import { place, remove } from 'arm/station/world';
import { type Case, type Move, stays, type World } from 'arm/station/spec';

/** The cell after `move`, its case set down; `own` it already off the pallet. */
const after = (cell: World, move: Move, own: Case): World => {
  const lifted = remove(cell, move.id);

  return stays(move.to)
    ? place(
        { ...lifted, cases: { ...lifted.cases, [move.id]: own } },
        move.id,
        move.at,
        move.facing
      )
    : lifted;
};

export { after };
