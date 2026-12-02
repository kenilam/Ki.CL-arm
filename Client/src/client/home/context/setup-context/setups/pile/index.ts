import type { Hex, Side } from 'arm/grid/hex';
import { PALLET } from 'arm/grid/layout';
import type { Target } from 'arm/hub';
import type { Case } from 'arm/station/spec';

import * as layer from './layer';
import { random } from './random';

const build = ({
  id,
  seed,
  layers,
}: {
  id: string;
  seed: number;
  layers: number;
}) => {
  const next = random(seed);

  return Array.from({ length: layers }).reduce<{
    cases: Case[];
    floor: number;
  }>(
    ({ cases, floor }, _, index) => {
      const laid = layer.lay({
        id,
        index,
        floor,
        top: index === layers - 1,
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

// A pallet for the board, its queue highest case first, so the top comes off first.
const pallet = ({
  id,
  parent,
  slot,
  to,
  seed,
  layers,
}: Pick<Target, 'id' | 'to'> & {
  parent: Hex;
  slot: Side;
  seed: number;
  layers: number;
}) => {
  const cases = build({ id, seed, layers });

  return {
    id,
    at: { parent, slot },
    to,
    cases,
    queue: [...cases]
      .sort((a, b) => {
        return b.at.y - a.at.y;
      })
      .map(({ id: own }) => {
        return own;
      }),
  };
};

export { pallet };
