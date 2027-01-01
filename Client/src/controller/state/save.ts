import * as physics from 'arm/physics';

import type { Arm, Saved } from './types';

/** The controller as data, for `restore` to make again on any thread (D190): its arm's world included, or left out of a copy (D204). */
const save = ({
  arm: { world, network, ...rest },
  worlds,
}: {
  arm: Arm;
  worlds: boolean;
}): Saved => {
  return {
    ...structuredClone(rest),
    world: worlds ? physics.save(world) : null,
  };
};

export { save };
