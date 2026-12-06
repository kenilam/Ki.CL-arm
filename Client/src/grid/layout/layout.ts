import type { Side } from 'arm/grid/hex';
import { Refused } from 'arm/grid/refused';

import { buffer } from './buffer';
import type { Belt, Layout } from './types';
import { unloading } from './unloading';

/**
 * A station's layout to start with: the belt lines past it, and the buffer
 * on the first slot left, behind for choice. Pallets come and go as the
 * arm picks them up, on the slots still free.
 */
const layout = ({
  belts = [],
  shared = [],
}: {
  belts?: Belt[];
  shared?: Side[];
}): Layout => {
  if (unloading(belts)) {
    return { pallets: [], buffer: null, belts, shared };
  }

  const at = buffer({ belts, shared });

  if (!at) {
    throw new Refused('no_buffer');
  }

  return { pallets: [], buffer: at, belts, shared };
};

export { layout };
