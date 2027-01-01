import type { Joints } from 'arm/protocol';
import * as physics from 'arm/physics';

import { takeover } from './takeover';
import type { Arm, Saved } from './types';

/** The controller `save` gave, made again on this thread; a copy's, which has no world, is taken over at `joints`, or where it stood (D204, D209). */
const restore = ({
  saved,
  joints,
  network,
}: {
  saved: Saved;
  joints?: Joints;
  network: Arm['network'];
}): Arm => {
  const { world, ...rest } = saved;

  if (!world) {
    return takeover({
      saved,
      joints: joints ?? saved.drive.joints,
      network,
    });
  }

  return { ...rest, world: physics.restore(world), network };
};

export { restore };
