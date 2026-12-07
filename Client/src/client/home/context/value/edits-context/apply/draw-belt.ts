import * as belt from 'arm/client/home/context/value/belt';

import type { Answered, Applied } from './types';

const drawBelt = ({
  change,
  edit,
  floor,
}: {
  change: { type: 'draw-belt' } & Parameters<typeof belt.draw>[0]['drawing'];
  edit: number;
  floor: Answered;
}): Applied => {
  const drawn = belt.draw({ drawing: change, floor });

  if (drawn.reason) {
    return { reason: drawn.reason };
  }

  return {
    message: {
      type: 'structure',
      edit,
      cells: drawn.cells,
      lines: drawn.lines,
    },
  };
};

export { drawBelt };
