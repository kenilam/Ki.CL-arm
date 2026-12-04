import React from 'react';

import { AXIS_COLORS } from 'arm/client/home/axes';
import { shapeOf } from 'arm/client/home/shapes';

import { useObstacleContext } from 'arm/client/home/panel/obstacles/obstacle/context';

import {
  AXES,
  type Dimension,
} from 'arm/client/home/panel/obstacles/obstacle/card/size/dimension/limits';

// A cone, or a cube for every other shape, seen as the floor's camera sees it: x to the left, y up, z going back.
const DRAWINGS: Record<
  'cone' | 'cube',
  { outline: string; edges: Partial<Record<Dimension, string>> }
> = {
  cone: {
    outline:
      'M2.22 19.33L12 1L21.78 19.33M2.22 19.33a9.78 3.67 0 1 0 19.56 0a9.78 3.67 0 1 0 -19.56 0',
    edges: { radius: 'M12 19.33H2.22', height: 'M12 19.33V1' },
  },
  cube: {
    outline:
      'M12 1L21.78 6.5V17.5L12 23L2.22 17.5V6.5ZM12 12L2.22 6.5M12 12L21.78 6.5M12 12V23',
    edges: {
      width: 'M12 23L2.22 17.5',
      height: 'M12 23V12',
      depth: 'M12 23L21.78 17.5',
    },
  },
};

// The obstacle's shape with the edge `dimension` measures drawn in its axis's colour, as the anchors on the floor are.
const Icon: React.FunctionComponent<{ dimension: Dimension }> = ({
  dimension,
}) => {
  const { id } = useObstacleContext();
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
