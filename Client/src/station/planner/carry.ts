import type { Point } from 'arm/protocol';
import type { Carried } from 'arm/model/body';
import type { Layout } from 'arm/grid/layout';
import { transfer } from 'arm/station/motion';
import { remove } from 'arm/station/world';
import type { Case, Refusal, Spot, Waypoint, World } from 'arm/station/spec';

import { envelope } from './envelope';
import { highest } from './highest';
import { places } from './places';
import { surroundings } from './surroundings';
import { toward } from './toward';
import type { Bound } from './types';

/**
 * Where a case on the pad goes from `from`, facing `facing`: a belt, or
 * the best place on the buffer the arm can get it to. `later` are cases
 * still to be picked up, which a buffer place shouldn't bury. It never goes
 * back in the way of `target`, on it or where the arm reaches through to it.
 */
const carry = (
  layout: Layout,
  cell: World,
  own: Case,
  from: Point,
  facing: number,
  to: Bound,
  later: string[],
  target: string
): { spot: Spot; waypoints: Waypoint[] } | { refused: Refusal } => {
  const carried: Carried = {
    size: own.size,
    yaw: 0,
    offset: { x: 0, y: -own.size[1] / 2, z: 0 },
  };
  const lifted = remove(cell, own.id);
  const { onto, places: found } = places(layout, cell, own, to, later, target);

  const blocked: (() => string[])[] = [];

  for (const spot of found) {
    const down = { ...spot.at, y: spot.at.y + own.size[1] / 2 };
    const way = transfer(
      from,
      down,
      [facing, spot.facing],
      carried,
      surroundings(lifted, own.id),
      Math.max(highest(lifted, own.id), envelope(layout)) +
        (cell.headroom ?? 0),
      { rise: true, fall: true }
    );

    if ('waypoints' in way) {
      return { spot, waypoints: way.waypoints };
    }

    blocked.push(way.blocked);
  }

  return {
    refused: {
      id: own.id,
      reason: onto && !found.length ? 'room' : 'way',
      to: toward(to),
      across: [
        ...new Set(
          blocked.flatMap((find) => {
            return find();
          })
        ),
      ],
    },
  };
};

export { carry };
