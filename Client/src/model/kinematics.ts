// Protocol
import type { Joints, Point } from 'arm/protocol';

// Constants
import { LINK, REACH, REST } from './constants';

// Model
import description from 'arm/model/arm/description.json';
import type { Description } from 'arm/model/description';
import { solve as solver } from 'arm/model/solvers';

const MODEL = description as Description;

/** The pad's heading on the floor plan, the way `rotation.y` turns. */
const bearing = ({ yaw, roll }: Joints) => {
  return yaw + roll;
};

/** Shortest signed turn from one heading to another, in `[-π, π]`. */
const shortest = (from: number, to: number) => {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
};

/** Shortest turn of the pad from one roll to another, in `[-π/2, π/2]`: half a turn round lines it up the same. */
const nearest = (from: number, to: number) => {
  return shortest(2 * from, 2 * to) / 2;
};

/**
 * Joint angles that put the suction pad on `target` with the hand pointing
 * straight down and the pad turned to `facing`, from the arm's own solver;
 * `null` when the arm can't get there within its joints' limits.
 */
const solve = (target: Point, grip: number, facing: number): Joints | null => {
  const values = solver(MODEL, { at: target, facing });

  if (!values) {
    return null;
  }

  const [yaw, shoulder, elbow, wrist, roll] = values;

  return { yaw, shoulder, elbow, wrist, roll, grip };
};

/** Where the suction pad is for a set of joint angles. */
const forward = ({ yaw, shoulder, elbow, wrist }: Joints): Point => {
  const fore = shoulder - elbow;
  const hand = fore + wrist;
  const radius =
    LINK.upper * Math.cos(shoulder) +
    LINK.fore * Math.cos(fore) +
    LINK.hand * Math.cos(hand);

  return {
    x: radius * Math.sin(yaw),
    y:
      LINK.base +
      LINK.upper * Math.sin(shoulder) +
      LINK.fore * Math.sin(fore) +
      LINK.hand * Math.sin(hand),
    z: radius * Math.cos(yaw),
  };
};

/**
 * The highest the pad can reach, hand down, above a spot on the floor plan;
 * minus infinity where it can't reach at all.
 */
const ceiling = ({ x, z }: Pick<Point, 'x' | 'z'>) => {
  const radius = Math.max(Math.hypot(x, z), REACH.min);
  const reach = LINK.upper + LINK.fore - REACH.slack;

  return radius >= reach
    ? -Infinity
    : LINK.base - LINK.hand + Math.sqrt(reach ** 2 - radius ** 2);
};

/** Turns a point about the vertical axis the way `rotation.y` does. */
const turn = ({ x, y, z }: Point, angle: number): Point => {
  return {
    x: x * Math.cos(angle) + z * Math.sin(angle),
    y,
    z: -x * Math.sin(angle) + z * Math.cos(angle),
  };
};

/**
 * `point` pulled just inside the workspace: out from the turret, down from
 * the reach ceiling, up off the floor. A plan from where the pad is starts
 * here, since the pad can sit a hair outside after a fast move.
 */
const inside = (point: Point, margin = 0.02): Point => {
  const radius = Math.hypot(point.x, point.z);
  const least = REACH.min + margin;
  const scaled =
    radius < least
      ? {
          x: (point.x / (radius || 1)) * least,
          z: (point.z / (radius || 1)) * least,
        }
      : { x: point.x, z: point.z };
  const top = ceiling(scaled) - margin;

  return {
    ...scaled,
    y: Math.min(
      Number.isFinite(top) ? top : point.y,
      Math.max(REACH.floor + margin, point.y)
    ),
  };
};

const rest = solve(REST, 0, 0);

if (!rest) {
  throw new Error('The arm cannot reach its rest pose');
}

/** Where the arm rests: the pad up and in front of the base. */
const HOME = rest;

export {
  HOME,
  bearing,
  ceiling,
  forward,
  inside,
  nearest,
  shortest,
  solve,
  turn,
};
