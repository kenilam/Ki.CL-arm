import type { Vector } from 'arm/grid/layout';
import * as physics from 'arm/physics';
import { edges, onBuffer } from 'arm/station/placement';
import { cases, place } from 'arm/station/world';
import type { Case, Spot, World } from 'arm/station/spec';

import { TRIAL } from './constants';

/** Whether every case on the pallet under `spot` stays where it stands in physics once `own` is set down there (D173). */
const steady = ({
  cell,
  own,
  spot,
  onto,
}: {
  cell: World;
  own: Case;
  spot: Spot;
  onto: Vector[];
}) => {
  const pallet = onto.find((one) => {
    return onBuffer(edges(one), spot);
  });

  if (!pallet) {
    return true;
  }

  const after = place(
    { ...cell, cases: { ...cell.cases, [own.id]: own } },
    own.id,
    spot.at,
    spot.facing
  );

  return physics.holds({
    world: cell.trial,
    cases: cases(after).filter((one) => {
      return onBuffer(edges(pallet), one);
    }),
    seconds: TRIAL,
  });
};

export { steady };
