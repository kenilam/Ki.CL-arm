import type { Point } from 'arm/protocol';
import type { Belt, Layout, Vector } from 'arm/grid/layout';
import { transfer } from 'arm/station/motion';
import { place, remove } from 'arm/station/world';
import {
  BUFFER,
  type Case,
  HERE,
  type Move,
  type Refusal,
  type Waypoint,
  type World,
} from 'arm/station/spec';

import { carry } from './carry';
import { ending } from './ending';
import { envelope } from './envelope';
import { highest } from './highest';
import { order } from './order';
import { surroundings } from './surroundings';
import { top } from './top';
import type { Bound, Plan, Reserved } from './types';

/**
 * The whole job for `target` bound for `belt`, or for pallets here when it
 * has none, played forward on a copy of the cell: each case in the way to
 * the buffer, then `target` where it's bound.
 * It starts from the pad at `pad`, facing `facing`, in contact with a case
 * if `touching`. `holding` is a case already on the pad, set down first.
 * `reserved` are cases already queued, each with its belt, which a buffer
 * place mustn't bury if it can help it. One of them in the way goes
 * straight to its belt, since it's going there anyway.
 *
 * A plan is only returned when every move in it works, so the arm never
 * picks up a case it has nowhere to put. Otherwise it says which case
 * couldn't be moved, why, and what was in the way.
 */
const plan = (
  layout: Layout,
  state: World,
  {
    target,
    belt,
    onto = [],
  }: { target: string; belt: Belt | null; onto?: Vector[] },
  pad: Point,
  {
    facing: start = 0,
    holding,
    reserved = {},
    touching = false,
  }: {
    facing?: number;
    holding?: Case;
    reserved?: Reserved;
    touching?: boolean;
  } = {}
): Plan => {
  const moves: Move[] = [];
  let cell = state;
  let from = pad;
  let facing = start;
  let inContact = touching;

  const settle = (
    own: Case,
    to: Bound,
    later: string[],
    reach: Waypoint[]
  ): Refusal | null => {
    const found = carry(layout, cell, own, from, facing, to, later, target);

    if ('refused' in found) {
      return found.refused;
    }

    const { spot, waypoints } = found;
    const last = waypoints[waypoints.length - 1];

    moves.push({
      id: own.id,
      to: to === BUFFER ? BUFFER : Array.isArray(to) ? HERE : to.id,
      from: own.at,
      at: spot.at,
      facing: spot.facing,
      waypoints: [...reach, ...ending(waypoints, 'place')],
    });
    cell =
      to === BUFFER || Array.isArray(to)
        ? place(
            { ...cell, cases: { ...cell.cases, [own.id]: own } },
            own.id,
            spot.at,
            spot.facing
          )
        : remove(cell, own.id);
    from = last.target;
    facing = last.facing;
    inContact = true;

    return null;
  };

  const bound = (id: string): Bound => {
    return id === target ? (belt ?? onto) : (reserved[id] ?? BUFFER);
  };

  // A case already on the pad goes first: its belt if it's asked for.
  if (holding) {
    const refused = settle(
      holding,
      bound(holding.id),
      Object.keys(reserved),
      []
    );

    if (refused) {
      return { refused };
    }

    if (holding.id === target) {
      return { moves, world: cell };
    }
  }

  const chain = order(cell, target);

  for (const [index, id] of chain.entries()) {
    const own = cell.cases[id];
    const pick = top(own);

    // Over to the case and down onto it, the pad turned to the case's own heading.
    const reach = transfer(
      from,
      pick,
      [facing, own.yaw],
      undefined,
      surroundings(cell, id),
      Math.max(highest(cell, id), envelope(layout)) + (cell.headroom ?? 0),
      { rise: inContact, fall: true }
    );

    if ('blocked' in reach) {
      return { refused: { id, reason: 'reach', across: reach.blocked() } };
    }

    from = pick;
    facing = own.yaw;
    cell = remove(cell, id);

    const refused = settle(
      own,
      bound(id),
      [...chain.slice(index + 1), ...Object.keys(reserved)],
      ending(reach.waypoints, 'pick')
    );

    if (refused) {
      return { refused };
    }
  }

  return { moves, world: cell };
};

export { plan };
