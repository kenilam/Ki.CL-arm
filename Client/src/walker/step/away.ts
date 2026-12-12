import type { Box } from 'arm/protocol';
import type { Point } from 'arm/walker/types';

/** Whether going from `from` to `to` takes it further from the middle of `other`. */
const away = ({ from, to, other }: { from: Point; to: Point; other: Box }) => {
  const [x, z] = [
    (other.min.x + other.max.x) / 2,
    (other.min.z + other.max.z) / 2,
  ];

  return Math.hypot(to.x - x, to.z - z) > Math.hypot(from.x - x, from.z - z);
};

export { away };
