import type { Solid } from 'arm/trial/home/workspace/context/solid';

import type { Conductor } from './state';

const sense = (conductor: Conductor, obstacles: Solid[], moved: boolean) => {
  conductor.state.obstacles = obstacles;
  conductor.changed = true;
  conductor.unsettled ||= moved;
};

export { sense };
