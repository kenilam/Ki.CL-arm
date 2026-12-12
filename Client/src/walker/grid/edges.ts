import type { Grid, Point } from 'arm/walker/types';

import { centre } from './centre';
import { half } from './footprint';

const edges = ({ grid, max }: { grid: Grid; max: Point }) => {
  grid.standing.forEach((_standing, cell) => {
    const { x, z } = centre({ grid, cell });
    const reach = half(grid);
    const off =
      x - reach < grid.origin.x ||
      z - reach < grid.origin.z ||
      x + reach > max.x ||
      z + reach > max.z;

    if (off) {
      grid.standing[cell] = 1;
    }
  });
};

export { edges };
