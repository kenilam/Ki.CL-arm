import { CELL } from 'arm/walker/constants';
import type { Grid, Point } from 'arm/walker/types';

import { HALF } from './footprint';

const span = ({ grid, min, max }: { grid: Grid; min: Point; max: Point }) => {
  const index = (value: number, origin: number, count: number) => {
    return Math.min(
      count - 1,
      Math.max(0, Math.floor((value - origin) / CELL))
    );
  };

  return {
    columns: [
      index(min.x - HALF, grid.origin.x, grid.columns),
      index(max.x + HALF, grid.origin.x, grid.columns),
    ],
    rows: [
      index(min.z - HALF, grid.origin.z, grid.rows),
      index(max.z + HALF, grid.origin.z, grid.rows),
    ],
  };
};

export { span };
