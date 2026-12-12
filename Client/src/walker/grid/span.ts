import { CELL } from 'arm/walker/constants';
import type { Grid, Point } from 'arm/walker/types';

import { half } from './footprint';

const span = ({ grid, min, max }: { grid: Grid; min: Point; max: Point }) => {
  const index = (value: number, origin: number, count: number) => {
    return Math.min(
      count - 1,
      Math.max(0, Math.floor((value - origin) / CELL))
    );
  };
  const reach = half(grid);

  return {
    columns: [
      index(min.x - reach, grid.origin.x, grid.columns),
      index(max.x + reach, grid.origin.x, grid.columns),
    ],
    rows: [
      index(min.z - reach, grid.origin.z, grid.rows),
      index(max.z + reach, grid.origin.z, grid.rows),
    ],
  };
};

export { span };
