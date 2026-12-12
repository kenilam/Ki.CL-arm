import * as physics from 'arm/physics';

import type { Arm, Saved } from './types';

/** The controller as data, its arm's world included, for `restore` to make again on any thread (D190). */
const save = ({ world, ...rest }: Arm): Saved => {
  return { ...structuredClone(rest), world: physics.save(world) };
};

export { save };
