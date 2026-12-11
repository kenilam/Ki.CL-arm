import { LOOK } from 'arm/walker/constants';
import type { Point, Walker } from 'arm/walker/types';

const stretch = ({ at, path }: Pick<Walker, 'at' | 'path'>) => {
  const corners: Point[] = [at];
  let left = LOOK;

  for (const to of path) {
    const from = corners[corners.length - 1];
    const length = Math.hypot(to.x - from.x, to.z - from.z);

    if (length >= left) {
      const share = left / length;

      corners.push({
        x: from.x + (to.x - from.x) * share,
        z: from.z + (to.z - from.z) * share,
      });

      return corners;
    }

    corners.push(to);
    left -= length;
  }

  return corners;
};

export { stretch };
