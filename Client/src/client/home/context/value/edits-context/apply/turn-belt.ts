import type { Side } from 'arm/grid/hex';

import { redraw } from './redraw';
import type { Answered, Applied } from './types';

// One side round its first cell, the same way an obstacle turns (D112).
const turnBelt = ({
  change,
  edit,
  floor,
}: {
  change: { type: 'turn-belt'; id: string; line: string; arm: string };
  edit: number;
  floor: Answered;
}): Applied => {
  return redraw({
    change,
    edit,
    floor,
    shape: ({ length, side }) => {
      return { side: ((side + 1) % 6) as Side, length };
    },
  });
};

export { turnBelt };
