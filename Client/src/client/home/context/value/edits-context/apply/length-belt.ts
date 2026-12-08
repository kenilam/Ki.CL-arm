import { redraw } from './redraw';
import type { Answered, Applied } from './types';

// The same way out of the same first cell, the new number of cells long (D108).
const lengthBelt = ({
  change,
  edit,
  floor,
}: {
  change: {
    type: 'length-belt';
    id: string;
    length: number;
    line: string;
    arm: string;
  };
  edit: number;
  floor: Answered;
}): Applied => {
  return redraw({
    change,
    edit,
    floor,
    shape: ({ side }) => {
      return { side, length: change.length };
    },
  });
};

export { lengthBelt };
