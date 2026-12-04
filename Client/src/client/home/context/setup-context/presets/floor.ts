import type { Floor } from 'arm/hub';

import * as pile from './pile';
import type { Preset } from './types';

// The floor the hub builds from a preset, each pallet's pile built from its slot and count.
const floor = ({ stations, belts, pallets, obstacles }: Preset): Floor => {
  return {
    cells: stations,
    lines: belts,
    pallets: pallets.map(pile.pallet),
    obstacles,
  };
};

export { floor };
