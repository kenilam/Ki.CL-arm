import type { Box } from 'arm/protocol';

import { onLine } from './on-line';
import type { Line } from './types';

/** Whether a box's footprint lies over a line's belt, at any height. */
const above = (found: Line, box: Box) => {
  const across = found.heading - Math.PI / 2;
  const corners = [
    [box.min.x, box.min.z],
    [box.max.x, box.min.z],
    [box.max.x, box.max.z],
    [box.min.x, box.max.z],
  ];
  const belt = [found.start, found.end].flatMap((distance) => {
    return [-found.width / 2, found.width / 2].map((lateral) => {
      const point = onLine(found, distance);

      return [
        point.x + lateral * Math.cos(across),
        point.z + lateral * Math.sin(across),
      ];
    });
  });
  // Two rectangles on the floor meet unless one of their four edge directions separates them.
  const axes = [
    [1, 0],
    [0, 1],
    [Math.cos(found.heading), Math.sin(found.heading)],
    [Math.cos(across), Math.sin(across)],
  ];
  const span = (points: number[][], [ax, az]: number[]) => {
    const values = points.map(([x, z]) => {
      return x * ax + z * az;
    });

    return [Math.min(...values), Math.max(...values)];
  };

  return axes.every((axis) => {
    const [a0, a1] = span(corners, axis);
    const [b0, b1] = span(belt, axis);

    return a0 <= b1 && b0 <= a1;
  });
};

export { above };
