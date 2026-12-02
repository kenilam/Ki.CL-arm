import type { Side } from 'arm/grid/hex';

import { along } from './along';
import { SLOT } from './constants';

/** Where a slot's centre is. */
const slot = (side: Side) => {
  return along(side, SLOT);
};

export { slot };
