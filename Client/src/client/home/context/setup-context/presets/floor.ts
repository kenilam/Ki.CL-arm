import type { Floor } from 'arm/hub';
import type { Case } from 'arm/station/spec';

import * as pile from './pile';
import type { Preset } from './types';

// The floor the hub builds from a preset, each pallet's pile built from its slot and count, or, given `cases`, the cases left on it, leaving out a pallet with none left.
const floor = (
  { stations, belts, pallets, obstacles }: Preset,
  cases?: Record<string, Case[]>
): Floor => {
  return {
    cells: stations,
    lines: belts,
    pallets: pallets.map(pile.pallet).flatMap((target) => {
      const left = cases ? (cases[target.id] ?? []) : target.cases;

      return left.length ? [{ ...target, cases: left }] : [];
    }),
    obstacles,
  };
};

export { floor };
