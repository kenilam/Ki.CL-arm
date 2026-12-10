import type { Point } from 'arm/protocol';
import type { Layout } from 'arm/grid/layout';
import { transfer } from 'arm/station/motion';
import type { Case, Move, World } from 'arm/station/spec';

import { ending } from './ending';
import { envelope } from './envelope';
import { highest } from './highest';
import { surroundings } from './surroundings';
import { top } from './top';

/** The case on the pad taken back down where it was picked up, from `from`, `to` the buffer or a pallet; or null when there's no way there. */
const putBack = (
  layout: Layout,
  cell: World,
  held: Case,
  from: Point,
  facing: number,
  touching: boolean,
  to: Move['to']
): Move | null => {
  const way = transfer(
    from,
    top(held),
    [facing, held.yaw],
    {
      id: held.id,
      size: held.size,
      yaw: 0,
      offset: { x: 0, y: -held.size[1] / 2, z: 0 },
    },
    surroundings(cell, held.id),
    Math.max(highest(cell, held.id), envelope(layout)) + (cell.headroom ?? 0),
    { rise: touching, fall: true }
  );

  return 'waypoints' in way
    ? {
        id: held.id,
        to,
        from: held.at,
        at: held.at,
        facing: held.yaw,
        waypoints: ending(way.waypoints, 'place'),
      }
    : null;
};

export { putBack };
