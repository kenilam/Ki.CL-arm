import { PALLET } from 'arm/grid/layout';
import type { Case } from 'arm/station/spec';

import * as layer from './layer';
import { random } from './random';
import { seed } from './seed';

// An arm across the belt finds no path to a case above the third layer.
const LAYERS = 3;

// A pile is seeded by its pallet's slot, or by the slot it came from when it was moved (D155).
const build = ({
  id,
  seed: slot = id,
  count,
}: {
  id: string;
  seed?: string;
  count: number;
}) => {
  const next = random(seed(slot));

  return Array.from({ length: LAYERS }).reduce<{
    cases: Case[];
    floor: number;
  }>(
    ({ cases, floor }) => {
      const laid = layer.lay({
        floor,
        room: count - cases.length,
        next,
        under: cases,
      });

      return {
        cases: [...cases, ...laid],
        floor: floor + (laid[0]?.size[1] ?? 0),
      };
    },
    { cases: [], floor: PALLET.size[1] }
  ).cases;
};

export { build };
