import type { Ease, Pose } from 'arm/protocol';
import { shortest } from 'arm/model/kinematics';

import { distance } from './distance';
import type { Segment } from './types';

const begin = (
  from: Pose,
  to: Pose,
  ease: Ease,
  { after, before, speed }: Pick<Segment, 'after' | 'before' | 'speed'>
): Segment => {
  return {
    from,
    to,
    ease,
    speed,
    length: distance(from.at, to.at),
    travelled: 0,
    turn: shortest(from.facing, to.facing),
    before,
    after,
  };
};

export { begin };
