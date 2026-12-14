import type { Joints } from 'arm/protocol';
import * as physics from 'arm/physics';

import { takeover } from './takeover';
import type { Arm, Saved } from './types';

/** The controller `save` gave, made again on this thread; a copy's, which has no world, is taken over at `joints`, or where it stood (D204, D209). */
const restore = ({ saved, joints }: { saved: Saved; joints?: Joints }): Arm => {
  const { world, ...rest } = saved;

  if (!world) {
    return takeover({ saved, joints: joints ?? saved.drive.joints });
  }

  return { ...rest, world: physics.restore(world) };
};

export { restore };
