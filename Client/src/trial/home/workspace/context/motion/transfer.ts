import type { Carried } from 'arm/trial/home/workspace/context/body';
import type { Point } from 'arm/trial/home/workspace/context/kinematics';

import { attempt } from './attempt';
import { blame } from './blame';
import { shortWay } from './short-way';
import type { Asked, Surroundings, Waypoint } from './types';
import { waypoints } from './waypoints';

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
