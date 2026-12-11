import type { Obstacle } from 'arm/protocol';
import * as place from 'arm/hub/room';
import { BODY, HEIGHTS, radius } from 'arm/walker';

import type { Props } from './types';
import { centre } from './centre';
import { room } from './room';

const grown = (box: Obstacle, height: number): Obstacle => {
  const half = radius({ height });
  const x = centre({ box, axis: 'x' });
  const z = centre({ box, axis: 'z' });

  return {
    ...box,
    min: { x: x - half, y: box.min.y, z: z - half },
    max: { x: x + half, y: box.min.y + height, z: z + half },
  };
};

/** A walker's height sizes it all round, in proportion, where it stands now: the field stops at the tallest walker that fits there, and the walker stays put where it was put (D188). */
const walker = {
  axes: (): ReadonlyArray<'x' | 'y' | 'z'> => {
    return ['x', 'y', 'z'];
  },
  limits: ({ box, standing, reach }: Props) => {
    const value = box.max.y - box.min.y;
    const across = Math.min(
      ...(['x', 'z'] as const).map((axis) => {
        return room({ axis, box: standing, reach, round: true });
      })
    );
    const tallest = Math.min(
      HEIGHTS.max,
      place.CEILING - standing.min.y,
      (across * BODY.height) / (2 * BODY.radius)
    );

    return {
      min: HEIGHTS.min,
      max: Math.max(value, Math.floor(tallest * 100 + 1e-6) / 100),
      value,
      at: (next: number) => {
        return grown(box, next);
      },
      stands: (next: number) => {
        return grown(standing, next);
      },
    };
  },
};

export { walker };
