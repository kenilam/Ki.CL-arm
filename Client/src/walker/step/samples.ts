import { CELL } from 'arm/walker/constants';
import type { Point } from 'arm/walker/types';

const samples = (corners: Point[]) => {
  return corners.slice(1).flatMap((to, index) => {
    const from = corners[index];
    const length = Math.hypot(to.x - from.x, to.z - from.z);
    const count = Math.max(1, Math.ceil(length / (CELL / 2)));

    return Array.from({ length: count }, (_step, step) => {
      const share = (step + 1) / count;

      return {
        x: from.x + (to.x - from.x) * share,
        z: from.z + (to.z - from.z) * share,
      };
    });
  });
};

export { samples };
