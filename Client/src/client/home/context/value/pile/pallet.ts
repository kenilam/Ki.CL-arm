import { type Child, childIndex } from 'arm/grid/child';
import type { Hex } from 'arm/grid/hex';

import { build } from './build';

const pallet = ({
  at,
  to,
  count,
  seed,
}: {
  at: Child;
  to: Hex;
  count: number;
  seed?: string;
}) => {
  const id = childIndex(at);

  return {
    id,
    at,
    to,
    cases: build({ id, seed, count }),
    count,
    queue: [],
    seed,
  };
};

export { pallet };
