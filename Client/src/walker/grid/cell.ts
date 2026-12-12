import { CELL } from 'arm/walker/constants';
import type { Grid, Point } from 'arm/walker/types';

const cell = ({ grid, at }: { grid: Grid; at: Point }) => {
  const column = Math.floor((at.x - grid.origin.x) / CELL);
  const row = Math.floor((at.z - grid.origin.z) / CELL);

  if (column < 0 || row < 0 || column >= grid.columns || row >= grid.rows) {
    return -1;
  }

  return row * grid.columns + column;
};

export { cell };
