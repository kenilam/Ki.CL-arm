import type { Joints } from 'arm/trial/home/workspace/context/kinematics';
import type { Solid } from 'arm/trial/home/workspace/context/solid';

import { MARGIN } from './constants';
import { posed } from './posed';
import type { Carried } from './types';

const hitting = (
  joints: Joints,
  carried: Carried | undefined,
  solids: Solid[],
  margin = MARGIN
) => {
  if (!solids.length) {
    return [];
  }

  const { meet, near } = posed(joints, carried, solids, margin);

  return near.filter(meet);
};

export { hitting };
