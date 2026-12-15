import type { Point } from 'arm/protocol';
import type { Layout, Vector } from 'arm/grid/layout';
import { type Carried, transfer } from 'arm/station/motion';
import { edges, onBuffer } from 'arm/station/placement';
import { cases, remove } from 'arm/station/world';
import type { Spot, World } from 'arm/station/spec';

import { envelope } from './envelope';
import { highest } from './highest';
import { surroundings } from './surroundings';

/** Whether only the cases already on the pallet under `spot` stand in the way there, so the pallet has no room left for the case (D245). */
const stacked = ({
  layout,
  lifted,
  carried,
  from,
  down,
  facing,
  spot,
  onto,
}: {
  layout: Layout;
  lifted: World;
  carried: Carried;
  from: Point;
  down: Point;
  facing: number;
  spot: Spot;
  onto: Vector[];
}) => {
  const pallet = onto.find((one) => {
    return onBuffer(edges(one), spot);
  });

  if (!pallet) {
    return false;
  }

  const without = cases(lifted)
    .filter((one) => {
      return onBuffer(edges(pallet), one);
    })
    .reduce((world, { id }) => {
      return remove(world, id);
    }, lifted);

  return (
    'waypoints' in
    transfer(
      from,
      down,
      [facing, spot.facing],
      carried,
      surroundings(without, carried.id),
      Math.max(highest(without, carried.id), envelope(layout)) +
        (lifted.headroom ?? 0),
      { rise: true, fall: true }
    )
  );
};

export { stacked };
