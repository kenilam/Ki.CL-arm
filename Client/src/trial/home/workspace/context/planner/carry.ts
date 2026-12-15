import type { Carried } from 'arm/trial/home/workspace/context/body';
import type { Point } from 'arm/trial/home/workspace/context/kinematics';
import {
  transfer,
  type Waypoint,
} from 'arm/trial/home/workspace/context/motion';
import type { Case, World } from 'arm/trial/home/workspace/context/spec';
import { remove } from 'arm/trial/home/workspace/context/world';

import { highest } from './highest';
import { places } from './places';
import { surroundings } from './surroundings';
import type { Move, Refusal } from './types';

/**
 * Where a case on the pad goes from `from`, facing `facing`: the belt, or
 * the best place on the buffer the arm can get it to. `later` are cases
 * still to be picked up, which a buffer place shouldn't bury. It never goes
 * back in the way of `target`, on it or where the arm reaches through to it,
 * or the next pick would go through it.
 */
const carry = (
  cell: World,
  own: Case,
  from: Point,
  facing: number,
  to: Move['to'],
  later: string[],
  target: string
):
  | { spot: { at: Point; turned: boolean }; waypoints: Waypoint[] }
  | { refused: Refusal } => {
  const carried: Carried = {
    size: own.size,
    yaw: 0,
    offset: { x: 0, y: -own.size[1] / 2, z: 0 },
  };
  const lifted = remove(cell, own.id);
  const found = places(cell, own, to, later, target);
  const blocked: (() => string[])[] = [];

  for (const spot of found) {
    const down = { ...spot.at, y: spot.at.y + own.size[1] / 2 };
    const way = transfer(
      from,
      down,
      [facing, spot.turned ? Math.PI / 2 : 0],
      carried,
      surroundings(lifted, own.id),
      highest(lifted, own.id),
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
      reason: to === 'buffer' && !found.length ? 'room' : 'way',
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
