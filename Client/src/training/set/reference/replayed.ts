import * as physics from 'arm/physics';
import { scene } from 'arm/training/scene';
import type { Cell } from 'arm/training/set/cells';
import { needs } from 'arm/training/set/needs';
import { most, names, parked } from 'arm/training/set/stock';

import { FILE } from './constants';
import { replay } from './replay';

const replayed = (cells: Cell[]) => {
  const stock = most(cells.map(needs));
  const made = scene(parked(stock));
  const written = cells.map((cell) => {
    return { cell, outputs: replay(cell) };
  });

  physics.free(made.world);

  return {
    'cells.xml': made.xml,
    [FILE]: `${JSON.stringify({ stock, names: names(stock), cells: written })}\n`,
  };
};

export { replayed };
