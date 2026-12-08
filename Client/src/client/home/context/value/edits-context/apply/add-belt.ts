import type { Hex, Side } from 'arm/grid/hex';

import { beltAt } from './belt-at';
import type { Answered, Applied } from './types';

// The belt the visitor chose (D117): from `start` out through `side`, `length` cells long, its pickup arm on the last.
const addBelt = ({
  change: { arm, length, line, side, start },
  edit,
  floor,
}: {
  change: {
    type: 'add-belt';
    start: Hex;
    side: Side;
    length: number;
    line: string;
    arm: string;
  };
  edit: number;
  floor: Answered;
}): Applied => {
  const laid = beltAt({ arm, floor, length, line, side, start });

  if (laid.reason) {
    return { reason: laid.reason };
  }

  return {
    message: { type: 'structure', edit, cells: laid.cells, lines: laid.lines },
  };
};

export { addBelt };
