import { type Child, childIndex } from 'arm/grid/child';
import type { Hex } from 'arm/grid/hex';

import { build } from './build';

const pallet = ({ at, to, count }: { at: Child; to: Hex; count: number }) => {
  const id = childIndex(at);

  return { id, at, to, cases: build({ id, count }), count, queue: [] };
};

export { pallet };
