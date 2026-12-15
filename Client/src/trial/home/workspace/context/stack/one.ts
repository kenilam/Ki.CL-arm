import type { Box } from 'arm/trial/home/workspace/context/box';
import { PALLET } from 'arm/trial/home/workspace/context/layout';
import { random } from './random';

import { CATALOG, GAP } from './constants';
import { fit } from './fit';
import type { Pile } from './types';

const one = (
  { layers, seed }: Pile,
  [x, , z]: [number, number, number],
  prefix: string
): Box[] => {
  const next = random(seed);
  const [width, base, depth] = PALLET.size;
  const boxes: Box[] = [];

  let floor = base;

  for (let layer = 0; layer < layers; layer++) {
    const { size, mass } = CATALOG[Math.floor(next() * CATALOG.length)];
    const [w, h, d] = size;
    const turned =
      fit(width, d) * fit(depth, w) > fit(width, w) * fit(depth, d);
    const [along, across] = turned ? [d, w] : [w, d];
    const columns = fit(width, along);
    const rows = fit(depth, across);

    for (let column = 0; column < columns; column++) {
      for (let row = 0; row < rows; row++) {
        if (layer === layers - 1 && next() < 0.3) {
          continue;
        }

        boxes.push({
          id: `${prefix}${layer}-${column}-${row}`,
          mass,
          position: [
            x + (column - (columns - 1) / 2) * (along + GAP),
            floor + h / 2,
            z + (row - (rows - 1) / 2) * (across + GAP),
          ],
          size,
          yaw: turned ? Math.PI / 2 : 0,
        });
      }
    }

    floor += h;
  }

  return boxes;
};

export { one };
