import type { Layout } from 'arm/grid/layout';

import { TALLEST } from 'arm/station/constants';

/** The height a swing must clear round `layout`: what rides its belts, whatever stands on its pallets. */
const envelope = (layout: Layout) => {
  return Math.max(
    0,
    ...layout.belts.map(({ height }) => {
      return height + TALLEST;
    })
  );
};

export { envelope };
