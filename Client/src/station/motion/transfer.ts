import type { Point } from 'arm/protocol';
import type { Carried } from 'arm/model/body';
import type { Waypoint } from 'arm/station/spec';

import { attempt } from './attempt';
import { blame } from './blame';
import { shortWay } from './short-way';
import type { Asked, Surroundings } from './types';
import { waypoints } from './waypoints';

/**
 * A way for the pad from `from` to `to` that goes straight up, swings at a
 * safe height, and comes straight down: the lowest height that works, wide
 * before tucked in, the short way round before the long. `rise` and `fall` say whether the ends are
 * in contact with a case, where only the links must keep off the stacks.
 * Returns the waypoints after `from`, or a way to find what's in the way.
 */
const transfer = (
  from: Point,
  to: Point,
  facing: [number, number],
  carried: Carried | undefined,
  surroundings: Surroundings,
  highest: number,
  ends: { rise: boolean; fall: boolean }
): { waypoints: Waypoint[] } | { blocked: () => string[] } => {
  const asked: Asked = {
    from,
    to,
    facing,
    carried,
    surroundings,
    highest,
    ends,
    hanging: carried ? carried.size[1] : 0,
    shortWay: shortWay(from, to),
  };
  const found = attempt(asked);

  // Worked out only when asked for: a caller with other ways to try seldom needs it.
  if (!found) {
    return {
      blocked: () => {
        return blame(asked);
      },
    };
  }

  return { waypoints: waypoints(asked, found) };
};

export { transfer };
