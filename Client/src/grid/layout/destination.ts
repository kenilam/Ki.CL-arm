import type { Hex } from 'arm/grid/hex';

import type { Layout } from './types';

/** Where a new pallet in the cell at `hex` is bound: the far end of a belt its arm loads, or the cell itself when it loads none. */
const destination = ({ belts, hex }: Pick<Layout, 'belts'> & { hex: Hex }) => {
  return (
    belts
      .find(({ downstream }) => {
        return downstream.length;
      })
      ?.downstream.at(-1) ?? hex
  );
};

export { destination };
