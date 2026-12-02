import type { Extent } from 'arm/station/spec';

import { GAP } from './constants';
import type { Edges } from './types';

/** The centres on each axis where a case `w` by `d` stands flush against a wall or a case already there. */
const flush = (edges: Edges, loaded: Extent[], w: number, d: number) => {
  return {
    xs: [
      edges.x[0] + w / 2,
      edges.x[1] - w / 2,
      ...loaded.flatMap(({ min, max }) => {
        return [max.x + GAP + w / 2, min.x - GAP - w / 2];
      }),
    ],
    zs: [
      edges.z[0] + d / 2,
      edges.z[1] - d / 2,
      ...loaded.flatMap(({ min, max }) => {
        return [max.z + GAP + d / 2, min.z - GAP - d / 2];
      }),
    ],
  };
};

export { flush };
