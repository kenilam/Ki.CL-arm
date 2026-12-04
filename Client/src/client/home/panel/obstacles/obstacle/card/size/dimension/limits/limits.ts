import type { Box } from 'arm/protocol';

import { AXES, SCALE } from './constants';
import type { Dimension, Reach } from './types';

import { resize } from './resize';
import { room } from './room';

/** How far `dimension` of `box` can go, as the field shows it, and the box at a given value of it. `reach` is how far each side can go, when it's been worked out. */
const limits = ({
  box,
  dimension,
  reach,
}: {
  box: Box;
  dimension: Dimension;
  reach: Reach;
}) => {
  const axes = AXES[dimension];
  const scale = SCALE[dimension];
  const round = axes.length > 1;
  const value = (box.max[axes[0]] - box.min[axes[0]]) * scale;
  const shortest = Math.min(
    ...axes.map((axis) => {
      return room({ axis, box, reach, round }) * scale;
    })
  );
  // To the hundredth below, so the field never offers a size a hair past the room.
  const max = Math.max(value, Math.floor(shortest * 100 + 1e-6) / 100);

  return {
    max,
    value,
    at: (next: number) => {
      return resize({ axes, box, size: next / scale, reach, round });
    },
  };
};

export { limits };
