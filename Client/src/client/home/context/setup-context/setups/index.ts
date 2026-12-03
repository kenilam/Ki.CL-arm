import type { Floor } from 'arm/hub';

import * as pile from './pile';

const ROW = [
  { q: 0, r: 0 },
  { q: 1, r: 0 },
  { q: 2, r: 0 },
];

const END = ROW[2];

const SETUPS: (Floor & { id: string })[] = [
  {
    id: 'one-line',
    cells: ROW.map((hex, index) => {
      return { hex, arm: `arm-${'abc'[index]}` };
    }),
    lines: [{ id: 'line-1', cells: ROW }],
    obstacles: [
      {
        id: 'block-1',
        min: { x: 1.5, y: 0, z: 1.9 },
        max: { x: 2.1, y: 0.9, z: 2.5 },
      },
    ],
    pallets: [
      pile.pallet({
        id: 'p1',
        parent: ROW[0],
        slot: 3,
        to: END,
        seed: 7,
        layers: 3,
      }),
      pile.pallet({
        id: 'p2',
        parent: ROW[0],
        slot: 4,
        to: END,
        seed: 11,
        layers: 2,
      }),
      pile.pallet({
        id: 'p3',
        parent: ROW[1],
        slot: 3,
        to: END,
        seed: 5,
        layers: 2,
      }),
    ],
  },
];

export { SETUPS };
