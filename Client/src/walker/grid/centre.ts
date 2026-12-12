import { CELL } from 'arm/walker/constants';
import type { Grid, Point } from 'arm/walker/types';

const centre = ({ grid, cell }: { grid: Grid; cell: number }): Point => {
  return {
    x: grid.origin.x + ((cell % grid.columns) + 0.5) * CELL,
    z: grid.origin.z + (Math.floor(cell / grid.columns) + 0.5) * CELL,
  };
};

export { centre };
