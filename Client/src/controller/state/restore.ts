import * as physics from 'arm/physics';

import type { Arm, Saved } from './types';

/** The controller `save` gave, made again on this thread. */
const restore = ({ world, ...rest }: Saved): Arm => {
  return { ...rest, world: physics.restore(world) };
};

export { restore };
