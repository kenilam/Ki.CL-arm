import type { Obstacle } from 'arm/protocol';
import * as place from 'arm/hub/room';

import type { Reach } from './types';
import { centre } from './centre';

type Props = {
  axis: 'x' | 'y' | 'z';
  box: Obstacle;
  reach: Reach;
  round: boolean;
};

/** How long `axis` of `box` can be: up to the ceiling from its underside, or between how far its sides reach, and never past the room's span. A round box grows from its centre, so its nearer side sets the limit. */
const room = ({ axis, box, reach, round }: Props) => {
  if (axis === 'y') {
    return place.CEILING - box.min.y;
  }

  const { low, high } = reach[axis] ?? {
    low: box.min[axis],
    high: box.max[axis],
  };
  const middle = centre({ box, axis });

  return Math.min(
    place.SPAN,
    round ? 2 * Math.min(middle - low, high - middle) : high - low
  );
};

export { room };
