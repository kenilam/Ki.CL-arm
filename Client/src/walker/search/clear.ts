import type { Grid, Point } from 'arm/walker/types';

import { crossed } from './crossed';

const clear = ({
  grid,
  blocked,
  from,
  to,
}: {
  grid: Grid;
  blocked: Uint8Array;
  from: Point;
  to: Point;
}) => {
  return crossed({ grid, from, to }).every((cell) => {
    return cell >= 0 && !blocked[cell];
  });
};

export { clear };
