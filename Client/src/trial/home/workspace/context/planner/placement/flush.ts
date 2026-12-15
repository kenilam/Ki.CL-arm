import type { Extent } from 'arm/trial/home/workspace/context/spec';

import { GAP } from './constants';
import { EDGES } from './edges';

const flush = (loaded: Extent[], w: number, d: number) => {
  return {
    xs: [
      EDGES.x[0] + w / 2,
      EDGES.x[1] - w / 2,
      ...loaded.flatMap(({ min, max }) => {
        return [max.x + GAP + w / 2, min.x - GAP - w / 2];
      }),
    ],
    zs: [
      EDGES.z[0] + d / 2,
      EDGES.z[1] - d / 2,
      ...loaded.flatMap(({ min, max }) => {
        return [max.z + GAP + d / 2, min.z - GAP - d / 2];
      }),
    ],
  };
};

export { flush };
