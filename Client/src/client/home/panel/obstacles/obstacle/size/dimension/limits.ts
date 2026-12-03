import type { Box } from 'arm/protocol';
import * as place from 'arm/hub/room';

type Dimension = 'width' | 'height' | 'depth' | 'radius';

// The axes each field sizes: a cone's radius sets its width and depth together, so it stays round.
const AXES = {
  width: ['x'],
  height: ['y'],
  depth: ['z'],
  radius: ['x', 'z'],
} as const;

// A field's value against the extent it sets: a radius is half of it.
const SCALE = { width: 1, height: 1, depth: 1, radius: 0.5 };

type Reach = Partial<Record<'x' | 'z', { low: number; high: number }>>;

/** How far `dimension` of `box` can go, as the field shows it, and the box at a given value of it. A height grows up from the underside; a width or depth from its centre, and from the other side where one side meets something; a radius from its centre only. `reach` is how far each side can go, when it's been worked out. */
const limits = (box: Box, dimension: Dimension, reach: Reach) => {
  const axes = AXES[dimension];
  const scale = SCALE[dimension];
  const round = axes.length > 1;
  const value = (box.max[axes[0]] - box.min[axes[0]]) * scale;
  const centre = (axis: 'x' | 'z') => {
    return (box.min[axis] + box.max[axis]) / 2;
  };
  const room = (axis: 'x' | 'y' | 'z') => {
    if (axis === 'y') {
      return place.CEILING - box.min.y;
    }

    const { low, high } = reach[axis] ?? {
      low: box.min[axis],
      high: box.max[axis],
    };

    return Math.min(
      place.SPAN,
      round ? 2 * Math.min(centre(axis) - low, high - centre(axis)) : high - low
    );
  };
  // To the hundredth below, so the field never offers a size a hair past the room.
  const max = Math.max(
    value,
    Math.floor(
      Math.min(
        ...axes.map((axis) => {
          return room(axis) * scale;
        })
      ) *
        100 +
        1e-6
    ) / 100
  );

  return {
    max,
    value,
    at: (next: number) => {
      const extent = next / scale;
      const sized = { ...box, min: { ...box.min }, max: { ...box.max } };

      axes.forEach((axis) => {
        const { low, high } =
          axis === 'y'
            ? { low: box.min.y, high: Infinity }
            : (reach[axis] ?? { low: box.min[axis], high: box.max[axis] });
        const middle = axis === 'y' ? 0 : centre(axis);
        const start =
          axis === 'y'
            ? box.min.y
            : round
              ? middle - extent / 2
              : Math.min(Math.max(middle - extent / 2, low), high - extent);

        sized.min[axis] = start;
        sized.max[axis] = start + extent;
      });

      return sized;
    },
  };
};

export { AXES, limits };
export type { Dimension, Reach };
