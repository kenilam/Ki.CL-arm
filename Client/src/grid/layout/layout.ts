import type { Side } from 'arm/grid/hex';

import { slot } from './slot';
import type { Belt, Layout } from './types';
import { under } from './under';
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

  const clear = ([5, 4, 3, 2, 1, 0] as Side[]).filter((side) => {
    return !belts.some((belt) => {
      return under(belt, side);
    });
  });
  const bufferSide =
    clear.find((side) => {
      return !shared.includes(side);
    }) ?? clear[0];

  if (bufferSide === undefined) {
    throw new Error('no slot left for the buffer');
  }

  return { pallets: [], buffer: slot(bufferSide), belts, shared };
};

export { layout };
