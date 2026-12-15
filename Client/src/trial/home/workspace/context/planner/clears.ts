import { type Carried, collides } from 'arm/trial/home/workspace/context/body';
import { type Point, solve } from 'arm/trial/home/workspace/context/kinematics';
import { line } from 'arm/trial/home/workspace/context/motion';
import type { Solid } from 'arm/trial/home/workspace/context/solid';
import type { Case } from 'arm/trial/home/workspace/context/spec';

import type { Move } from './types';

/**
 * Whether the rest of a job, from the pad at `pad` on through `moves` from move `move`, step `step`, still keeps clear of
 * `obstacles`. `holding` is the case on the pad now. The cases are where
 * the job left them, so only the obstacles need checking again.
 */
const clears = (
  moves: Move[],
  { move, step }: { move: number; step: number },
  pad: Point,
  holding: Case | undefined,
  cells: Record<string, Case>,
  obstacles: Solid[]
) => {
  let from = pad;
  let own = holding;

  return moves.slice(move).every((next, index) => {
    return next.waypoints.slice(index ? 0 : step).every((waypoint) => {
      const carried: Carried | undefined = own && {
        size: own.size,
        yaw: 0,
        offset: { x: 0, y: -own.size[1] / 2, z: 0 },
      };
      const ok = line(from, waypoint.target).every((point) => {
        return !collides(
          solve(point, own ? 1 : 0, waypoint.facing),
          carried,
          obstacles
        );
      });

      from = waypoint.target;
      own =
        waypoint.action === 'pick'
          ? cells[next.id]
          : waypoint.action === 'place'
            ? undefined
            : own;

      return ok;
    });
  });
};

export { clears };
