import { LEVEL } from 'arm/station/world';
import type { Extent } from 'arm/station/spec';

import { TOUCH } from './constants';
import type { Edges } from './types';

/** How many of a box's four sides touch a wall of the buffer or a neighbour. */
const contact = (EDGES: Edges, box: Extent, loaded: Extent[]) => {
  const sides = [
    Math.abs(box.min.x - EDGES.x[0]) < TOUCH,
    Math.abs(box.max.x - EDGES.x[1]) < TOUCH,
    Math.abs(box.min.z - EDGES.z[0]) < TOUCH,
    Math.abs(box.max.z - EDGES.z[1]) < TOUCH,
  ];

  loaded.forEach((other) => {
    if (other.min.y > box.max.y - LEVEL || other.max.y < box.min.y + LEVEL) {
      return;
    }

    const alongZ =
      other.min.z < box.max.z - LEVEL && other.max.z > box.min.z + LEVEL;
    const alongX =
      other.min.x < box.max.x - LEVEL && other.max.x > box.min.x + LEVEL;

    if (alongZ && Math.abs(other.max.x - box.min.x) < TOUCH) {
      sides[0] = true;
    }
    if (alongZ && Math.abs(other.min.x - box.max.x) < TOUCH) {
      sides[1] = true;
    }
    if (alongX && Math.abs(other.max.z - box.min.z) < TOUCH) {
      sides[2] = true;
    }
    if (alongX && Math.abs(other.min.z - box.max.z) < TOUCH) {
      sides[3] = true;
    }
  });

  return sides.filter(Boolean).length;
};

export { contact };
