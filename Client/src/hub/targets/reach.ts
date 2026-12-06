import { neighbour } from 'arm/grid/hex';
import type { Target } from 'arm/hub/board';

/** The cells whose arms can reach a pallet: the one it stands in, and the neighbour across the edge its slot shares. */
const reach = ({ parent, slot }: Target['at']) => {
  return [parent, neighbour(parent, slot)];
};

export { reach };
