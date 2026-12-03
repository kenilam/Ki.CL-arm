import type { Side } from './types';

/** The side of the neighbour that faces back. */
const opposite = (side: Side): Side => {
  return ((side + 3) % 6) as Side;
};

export { opposite };
