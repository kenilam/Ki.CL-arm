import { CONVEYOR } from 'arm/trial/home/workspace/context/layout';

import type { Conductor } from './state';
import type { Frame } from './types';

/*
 * The belt carries what's on it off. Past the end, the belt takes it out
 * of the cell, the one place that does; here it only stops being moved.
 */
const ride = ({ state }: Conductor, input: Frame) => {
  state.riders.forEach((rider, id) => {
    rider.z += CONVEYOR.speed * Math.min(input.delta, 0.1);

    if (rider.z > CONVEYOR.end + 0.2) {
      state.riders.delete(id);
    }
  });
};

export { ride };
