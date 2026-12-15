import type { Move } from 'arm/trial/home/workspace/context/planner';

import type { Conductor } from './state';

const begin = (conductor: Conductor, target: string, moves: Move[]) => {
  conductor.state.job = { move: 0, moves, step: 0, target };
  conductor.leg = null;
};

export { begin };
