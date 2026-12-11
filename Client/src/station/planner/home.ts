import type { Point } from 'arm/protocol';
import type { Layout } from 'arm/grid/layout';
import { REST } from 'arm/model/kinematics';
import { transfer } from 'arm/station/motion';
import type { Case, Move, World } from 'arm/station/spec';

import { envelope } from './envelope';
import { highest } from './highest';
import { surroundings } from './surroundings';

/** A way for the pad from `from` back to rest, with `held` on it if there is one, clear of everything the station knows of (D176); or null when there's none. */
const home = (
  layout: Layout,
  cell: World,
  from: Point,
  facing: number,
  touching: boolean,
  held: Case | null
): Move | null => {
  const id = held?.id ?? '';
  const way = transfer(
    from,
    REST,
    [facing, 0],
    held
      ? {
          id,
          size: held.size,
          yaw: 0,
          offset: { x: 0, y: -held.size[1] / 2, z: 0 },
        }
      : undefined,
    surroundings(cell, id),
    Math.max(highest(cell, id), envelope(layout)) + (cell.headroom ?? 0),
    { rise: touching, fall: false }
  );

  return 'waypoints' in way
    ? { id, to: '', from, at: REST, facing: 0, waypoints: way.waypoints }
    : null;
};

export { home };
