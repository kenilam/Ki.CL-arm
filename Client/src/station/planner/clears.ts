import type { Box, Point } from 'arm/protocol';
import { type Carried, collides } from 'arm/model/body';
import { solve } from 'arm/model/kinematics';
import { line } from 'arm/station/motion';
import type { Case, Move } from 'arm/station/spec';

/**
 * Whether the rest of a job, from the pad at `pad` on through `moves` from
 * move `move`, waypoint `step`, still keeps clear of `obstacles`. `holding`
 * is the case on the pad now. The cases are where the job left them, so
 * only the obstacles need checking again.
 */
const clears = (
  moves: Move[],
  { move, step }: { move: number; step: number },
  pad: Point,
  holding: Case | undefined,
  cells: Record<string, Case>,
  obstacles: Box[]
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
        const joints = solve(point, own ? 1 : 0, waypoint.facing);

        return joints !== null && !collides(joints, carried, obstacles);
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
