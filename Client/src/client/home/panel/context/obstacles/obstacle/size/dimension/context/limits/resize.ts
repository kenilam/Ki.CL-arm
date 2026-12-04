import type { Box } from 'arm/protocol';

import { centre } from './centre';
import type { Reach } from './types';

type Props = {
  axes: ReadonlyArray<'x' | 'y' | 'z'>;
  box: Box;
  extent: number;
  reach: Reach;
  round: boolean;
};

/** `box` with `extent` along each of `axes`. A height grows up from the underside; a round box from its centre; a width or depth from its centre, and from the other side where one side meets the end of its reach. */
const resize = ({ axes, box, extent, reach, round }: Props) => {
  const sized = { ...box, min: { ...box.min }, max: { ...box.max } };
  const start = (axis: 'x' | 'y' | 'z') => {
    if (axis === 'y') {
      return box.min.y;
    }

    const middle = centre(box, axis);

    if (round) {
      return middle - extent / 2;
    }

    const { low, high } = reach[axis] ?? {
      low: box.min[axis],
      high: box.max[axis],
    };

    return Math.min(Math.max(middle - extent / 2, low), high - extent);
  };

  axes.forEach((axis) => {
    sized.min[axis] = start(axis);
    sized.max[axis] = sized.min[axis] + extent;
  });

  return sized;
};

export { resize };
