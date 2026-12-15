import {
  along,
  speed,
  type Waypoint,
} from 'arm/trial/home/workspace/context/motion';
import type { Move } from 'arm/trial/home/workspace/context/planner';

import { arrive } from './arrive';
import { ARRIVED, SQUARE } from './constants';
import type { Conductor } from './state';
import type { Command, Frame, Job } from './types';

const walk = (
  conductor: Conductor,
  input: Frame,
  current: Job,
  move: Move,
  waypoint: Waypoint
): Command => {
  const { state } = conductor;

  conductor.leg ??= { from: input.pad, travelled: 0 };

  const leg = conductor.leg;
  const { from, travelled } = leg;
  const length = Math.hypot(
    waypoint.target.x - from.x,
    waypoint.target.y - from.y,
    waypoint.target.z - from.z
  );
  leg.travelled +=
    speed(waypoint.ease, travelled, length - travelled) *
    Math.min(input.delta, 0.1);

  const command = {
    target: along(from, waypoint.target, leg.travelled),
    grip: state.holding ? 1 : 0,
    facing: waypoint.facing,
  };

  /*
   * There once it's in place and turned square, so it never comes down on
   * a case, or lets one go, at an angle. The pad lines up the same turned
   * half a turn, and the arm takes whichever is nearer, so a half turn out
   * counts as square.
   */
  const off = 2 * (input.facing - waypoint.facing);
  const there =
    leg.travelled >= length &&
    Math.hypot(
      input.pad.x - waypoint.target.x,
      input.pad.y - waypoint.target.y,
      input.pad.z - waypoint.target.z
    ) < ARRIVED &&
    Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) / 2 < SQUARE;

  if (!there) {
    return command;
  }

  arrive(conductor, input, current, move, waypoint);

  return command;
};

export { walk };
