import { type Child, childIndex } from 'arm/grid/child';
import type { Hex } from 'arm/grid/hex';
import { PALLET } from 'arm/grid/layout';
import type { Case } from 'arm/station/spec';

import * as layer from './layer';
import { random } from './random';
import { seed } from './seed';

// An arm across the belt finds no path to a case above the third layer.
const LAYERS = 3;

const build = ({ id, count }: { id: string; count: number }) => {
  const next = random(seed(id));

  return Array.from({ length: LAYERS }).reduce<{
    cases: Case[];
    floor: number;
  }>(
    ({ cases, floor }, _, index) => {
      const laid = layer.lay({
        id,
        index,
        floor,
        room: count - cases.length,
        next,
      });

      return {
        cases: [...cases, ...laid],
        floor: floor + (laid[0]?.size[1] ?? 0),
      };
    },
    { cases: [], floor: PALLET.size[1] }
  ).cases;
};

const pallet = ({ at, to, count }: { at: Child; to: Hex; count: number }) => {
  const id = childIndex(at);

  return { id, at, to, cases: build({ id, count }), queue: [] };
};

export { pallet };
