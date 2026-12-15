import type { Waypoint } from 'arm/trial/home/workspace/context/motion';
import type { Move } from 'arm/trial/home/workspace/context/planner';

import { act } from './act';
import type { Conductor } from './state';
import type { Frame, Job } from './types';

const arrive = (
  conductor: Conductor,
  input: Frame,
  current: Job,
  move: Move,
  waypoint: Waypoint
) => {
  const { state } = conductor;

  if (waypoint.action) {
    act(conductor, waypoint, move, input);
  }

  if (!waypoint.action && waypoint.ease === 'swing') {
    conductor.touching = false;
  }

  conductor.leg = null;

  const step =
    current.step + 1 < move.waypoints.length
      ? { ...current, step: current.step + 1 }
      : { ...current, move: current.move + 1, step: 0 };

  // The job may have been planned again meanwhile; only move on through the one this was.
  if (state.job === current) {
    state.job = step.move < current.moves.length ? step : null;
  }
};

export { arrive };
