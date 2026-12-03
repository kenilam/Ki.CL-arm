import type { Box, Joints } from 'arm/protocol';

import { MARGIN } from './constants';
import { posed } from './posed';
import type { Carried } from './types';

/** Which of `solids` the arm, posed at `joints` and carrying `carried`, comes within `margin` of. */
const hitting = (
  joints: Joints,
  carried: Carried | undefined,
  solids: Box[],
  margin = MARGIN
) => {
  if (!solids.length) {
    return [];
  }

  const { meet, near } = posed(joints, carried, solids, margin);

  return near.filter(meet);
};

export { hitting };
