import React from 'react';

import type { Box } from 'arm/protocol';

import { AXIS_COLORS, shapeOf } from 'arm/client/home/context';

import {
  AXES,
  type Dimension,
} from 'arm/client/home/panel/obstacles/obstacle/size/dimension/limits';

// A cone, or a cube for every other shape, seen as the floor's camera sees it: x to the left, y up, z going back.
const DRAWINGS: Record<
  'cone' | 'cube',
  { outline: string; edges: Partial<Record<Dimension, string>> }
> = {
  cone: {
    outline: 'M4 18L12 3L20 18M4 18a8 3 0 1 0 16 0a8 3 0 1 0 -16 0',
    edges: { radius: 'M12 18H4', height: 'M12 18V3' },
  },
  cube: {
    outline:
      'M12 3L20 7.5V16.5L12 21L4 16.5V7.5ZM12 12L4 7.5M12 12L20 7.5M12 12V21',
    edges: {
      width: 'M12 21L4 16.5',
      height: 'M12 21V12',
      depth: 'M12 21L20 16.5',
    },
  },
};

// The obstacle's shape with the edge `dimension` measures drawn in its axis's colour, as the anchors on the floor are.
const Icon: React.FunctionComponent<
  Pick<Box, 'id'> & { dimension: Dimension }
> = ({ dimension, id }) => {
  const { edges, outline } =
    DRAWINGS[shapeOf({ id }) === 'cone' ? 'cone' : 'cube'];

  return (
    <svg
      aria-hidden
      fill='none'
      stroke='currentColor'
      strokeLinecap='round'
      strokeLinejoin='round'
      strokeWidth={2}
      viewBox='0 0 24 24'
    >
      <path d={outline} />
      <path d={edges[dimension]} stroke={AXIS_COLORS[AXES[dimension][0]]} />
    </svg>
  );
};

export { Icon };
