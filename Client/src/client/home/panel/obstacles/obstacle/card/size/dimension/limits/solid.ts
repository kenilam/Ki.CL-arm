import { AXES, MIN, SCALE } from './constants';
import type { Dimension, Props } from './types';

import { resize } from './resize';
import { room } from './room';

/** A shape whose sizes are each its own: a field sizes its axes, up to the room it has. */
const solid = {
  axes: (dimension: Dimension): ReadonlyArray<'x' | 'y' | 'z'> => {
    return AXES[dimension];
  },
  limits: ({ box, dimension, reach }: Props) => {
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
    const at = (next: number) => {
      return resize({ axes, box, size: next / scale, reach, round });
    };

    return { min: MIN, max, value, at, stands: at };
  },
};

export { solid };
