import { centre, type Hex } from 'arm/grid/hex';
import type { Box } from 'arm/protocol';

// Whether an obstacle stands where a cell's arm would: over the cell's middle.
const covered = ({ hex, obstacles }: { hex: Hex; obstacles: Box[] }) => {
  const { x, z } = centre(hex);

  return obstacles.some(({ max, min }) => {
    return min.x <= x && x <= max.x && min.z <= z && z <= max.z;
  });
};

export { covered };
