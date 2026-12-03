import { useMemo } from 'react';

import type { Box } from 'arm/protocol';

type Point = [number, number, number];

// The box's twelve edges as pairs of points round its centre, and its eight corners.
const useEdges = (box: Box | undefined) => {
  return useMemo(() => {
    if (!box) {
      return { corners: [] as Point[], edges: [] as Point[] };
    }

    const x = (box.max.x - box.min.x) / 2;
    const y = (box.max.y - box.min.y) / 2;
    const z = (box.max.z - box.min.z) / 2;
    const corners: Point[] = [-1, 1].flatMap((sx) => {
      return [-1, 1].flatMap((sy) => {
        return [-1, 1].map((sz): Point => {
          return [sx * x, sy * y, sz * z];
        });
      });
    });
    const edges = corners.flatMap((a, i) => {
      return corners.slice(i + 1).flatMap((b) => {
        const differ = a.filter((value, axis) => {
          return value !== b[axis];
        }).length;

        return differ === 1 ? [a, b] : [];
      });
    });

    return { corners, edges };
  }, [box]);
};

export { useEdges };
