import type { Point } from 'arm/protocol';
import type { Carried } from 'arm/model/body';
import type { Belt, Layout } from 'arm/grid/layout';
import { transfer } from 'arm/station/motion';
import { spots } from 'arm/station/placement';
import { place, remove } from 'arm/station/world';
import {
  BUFFER,
  type Case,
  type Refusal,
  type Spot,
  type Waypoint,
  type World,
} from 'arm/station/spec';

import { TRIES } from './constants';
import { drops } from './drops';
import { envelope } from './envelope';
import { highest } from './highest';
import { order } from './order';
import { surroundings } from './surroundings';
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
  const back = { ...cell, cases: { ...cell.cases, [own.id]: own } };
  const clear = (spot: Spot) => {
    return !order(place(back, own.id, spot.at, spot.facing), target).includes(
      own.id
    );
  };
  const places: Spot[] = [];

  const onto =
    to === BUFFER
      ? layout.buffer
        ? [layout.buffer]
        : []
      : Array.isArray(to)
        ? to
        : null;

  // Only a case put out of the way must stay out of the way; the one asked for goes where it's bound.
  for (const spot of onto
    ? spots(layout, back, own.id, later, onto)
    : drops(to as Belt, own)) {
    if (places.length === TRIES) {
      break;
    }
    if (to !== BUFFER || clear(spot)) {
      places.push(spot);
    }
  }

  const blocked: (() => string[])[] = [];

  for (const spot of places) {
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
      reason: onto && !places.length ? 'room' : 'way',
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
