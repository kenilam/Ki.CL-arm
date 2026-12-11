import type { Grid, Point } from 'arm/walker/types';

import { centre } from './centre';
import { HALF } from './footprint';

const edges = ({ grid, max }: { grid: Grid; max: Point }) => {
  grid.standing.forEach((_standing, cell) => {
    const { x, z } = centre({ grid, cell });
    const off =
      x - HALF < grid.origin.x ||
      z - HALF < grid.origin.z ||
      x + HALF > max.x ||
      z + HALF > max.z;

    if (off) {
      grid.standing[cell] = 1;
    }
  });
};

export { edges };
