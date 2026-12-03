import type { Box } from 'arm/protocol';

import { fits } from './fits';
import type { Room } from './types';

// How far apart the places tried are, in metres, and how far out from the start they're tried.
const GRID = 0.1;
const RINGS = 80;

type Point = { x: number; z: number };

/** The free place for `box` closest to `at` on the floor, as its centre, or null when there's none within reach of it. */
const nearest = (room: Room, box: Box, at: Point): Point | null => {
  const half = {
    x: (box.max.x - box.min.x) / 2,
    z: (box.max.z - box.min.z) / 2,
  };
  const free = ({ x, z }: Point) => {
    return fits(room, {
      ...box,
      min: { ...box.min, x: x - half.x, z: z - half.z },
      max: { ...box.max, x: x + half.x, z: z + half.z },
    });
  };
  const distance = ({ x, z }: Point) => {
    return Math.hypot(x - at.x, z - at.z);
  };

  // Ring by ring outward, so the first free places found are among the closest.
  for (let ring = 0; ring <= RINGS; ring++) {
    const found: Point[] = [];

    for (let i = -ring; i <= ring; i++) {
      for (const [dx, dz] of [
        [i, -ring],
        [i, ring],
        [-ring, i],
        [ring, i],
      ]) {
        const point = { x: at.x + dx * GRID, z: at.z + dz * GRID };

        if (free(point)) {
          found.push(point);
        }
      }
    }

    if (found.length) {
      return found.sort((a, b) => {
        return distance(a) - distance(b);
      })[0];
    }
  }

  return null;
};

export { nearest };
