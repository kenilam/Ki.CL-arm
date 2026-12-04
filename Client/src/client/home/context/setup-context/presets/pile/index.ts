import { childIndex } from 'arm/grid/child';
import { PALLET } from 'arm/grid/layout';
import type { Case } from 'arm/station/spec';

import type { Preset } from 'arm/client/home/context/setup-context/presets/types';

import * as layer from './layer';
import { random } from './random';
import { seed } from './seed';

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

// A pallet for the board with nothing queued, named by its slot, which seeds its pile: each case goes once the visitor clicks it.
const pallet = ({ at, to, count }: Preset['pallets'][number]) => {
  const id = childIndex(at);

  return { id, at, to, cases: build({ id, count }), queue: [] };
};

export { pallet };
