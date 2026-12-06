import { index } from 'arm/grid/hex';
import * as lines from 'arm/hub/lines';
import * as stations from 'arm/hub/stations';

import type { Next } from './next';

const proposed = (after: Next) => {
  const laid = { ...after, floor: lines.floor(after) };

  return {
    ...laid,
    layouts: new Map(
      laid.cells.map(({ hex }) => {
        return [index(hex), stations.layoutOf(laid, hex)];
      })
    ),
  };
};

export { proposed };
