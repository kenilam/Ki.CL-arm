import type { Point } from 'arm/protocol';

import type { Edges } from './types';

const onBuffer = (EDGES: Edges, { at }: { at: Point }) => {
  return (
    at.x > EDGES.x[0] &&
    at.x < EDGES.x[1] &&
    at.z > EDGES.z[0] &&
    at.z < EDGES.z[1]
  );
};

export { onBuffer };
