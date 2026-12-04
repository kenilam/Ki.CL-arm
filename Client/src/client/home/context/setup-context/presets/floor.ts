import type { Floor } from 'arm/hub';

import * as pile from './pile';
import type { Preset } from './types';

const floor = (
  { stations, belts, pallets, obstacles }: Preset,
  placed?: Floor['pallets']
): Floor => {
  return {
    cells: stations,
    lines: belts,
    pallets: placed ?? pallets.map(pile.pallet),
    obstacles,
  };
};

export { floor };
