import type { Cell, Floor, Line, Target } from 'arm/hub';
import type { Box } from 'arm/protocol';

import * as pile from 'arm/client/home/context/value/pile';

const floor = (
  {
    stations,
    belts,
    pallets,
    obstacles,
  }: {
    stations: Cell[];
    belts: Line[];
    pallets: Parameters<typeof pile.pallet>[0][];
    obstacles: Box[];
  },
  targets?: Target[]
): Floor => {
  return {
    cells: stations,
    lines: belts,
    pallets: targets ?? pallets.map(pile.pallet),
    obstacles,
  };
};

export { floor };
