import type { Side } from 'arm/grid/hex';

import { on } from './on';
import type { Layout } from './types';
import { under } from './under';

/** Whether a slot has nothing on it: no belt over it, no pallet, not the buffer. */
const free = ({ belts, buffer, pallets }: Layout, side: Side) => {
  return (
    !belts.some((one) => {
      return under(one, side);
    }) &&
    !pallets.some((one) => {
      return one.side === side;
    }) &&
    !on(buffer, side)
  );
};

export { free };
