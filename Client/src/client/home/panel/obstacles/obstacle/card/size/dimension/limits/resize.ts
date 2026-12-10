import type { Obstacle } from 'arm/protocol';

import type { Reach } from './types';
import { centre } from './centre';

type Props = {
  axes: ReadonlyArray<'x' | 'y' | 'z'>;
  box: Obstacle;
  size: number;
  reach: Reach;
  round: boolean;
};

/** `box` with `size` along each of `axes`. A height grows up from the underside; a round box from its centre; a width or depth from its centre, and from the other side where one side meets the end of its reach. */
const resize = ({ axes, box, size, reach, round }: Props) => {
  const sized = { ...box, min: { ...box.min }, max: { ...box.max } };
  const start = (axis: 'x' | 'y' | 'z') => {
    if (axis === 'y') {
      return box.min.y;
    }

    const middle = centre({ box, axis });

    if (round) {
      return middle - size / 2;
    }

    const { low, high } = reach[axis] ?? {
      low: box.min[axis],
      high: box.max[axis],
    };

    return Math.min(Math.max(middle - size / 2, low), high - size);
  };

  axes.forEach((axis) => {
    sized.min[axis] = start(axis);
    sized.max[axis] = sized.min[axis] + size;
  });

  return sized;
};

export { resize };
