import * as hex from 'arm/grid/hex';
import type { Box } from 'arm/protocol';

// How far every box grows all round, so the room leaves that much round what it fits.
const MARGIN = hex.RADIUS;

const grown = ({ max, min, ...box }: Box): Box => {
  return {
    ...box,
    min: { x: min.x - MARGIN, y: min.y - MARGIN, z: min.z - MARGIN },
    max: { x: max.x + MARGIN, y: max.y + MARGIN, z: max.z + MARGIN },
  };
};

export { grown };
