import * as physics from 'arm/physics';

import type { Arm, Saved } from './types';

/** The controller `save` gave, made again on this thread; a copy's, which has no world, isn't made again yet (D204). */
const restore = ({ world, ...rest }: Saved): Arm => {
  if (!world) {
    throw new Error('A copy has no world to make the controller again from');
  }

  return { ...rest, world: physics.restore(world) };
};

export { restore };
