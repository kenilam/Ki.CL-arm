import type { Box } from 'arm/protocol';
import { CELL } from 'arm/walker/constants';
import { radius } from 'arm/walker/radius';
import type { Grid, Point } from 'arm/walker/types';

/** How far from a square's centre a walker anywhere in it can reach: its own size and half a square, so a square left free is free all over. */
const half = ({ height }: Pick<Grid, 'height'>) => {
  return radius({ height }) + CELL / 2;
};

const footprint = ({ grid, at }: { grid: Grid; at: Point }): Box => {
  const reach = half(grid);

  return {
    id: '',
    min: { x: at.x - reach, y: 0, z: at.z - reach },
    max: { x: at.x + reach, y: grid.height, z: at.z + reach },
  };
};

export { footprint, half };
