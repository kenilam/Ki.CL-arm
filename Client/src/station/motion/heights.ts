import type { Point } from 'arm/protocol';
import { ceiling } from 'arm/model/kinematics';

import { CLEARANCE, HEADROOM, RISE } from './constants';

/**
 * The travel heights worth trying between two spots, as the swing's start
 * and end, lowest first: level swings, then ones that glide down from a
 * height the end can't be held at to the highest it can, so a case clears a
 * tall pile and still reaches out over a far belt.
 */
const heights = (from: Point, to: Point, highest: number, hanging: number) => {
  const [start, end] = [ceiling(from), ceiling(to)].map((one) => {
    return one - HEADROOM;
  });
  const top = Math.min(start, end);
  const low = Math.max(highest + hanging + CLEARANCE, from.y, to.y);
  const level: number[] = [];
  const gliding: number[] = [];

  for (let y = low; y < top; y += RISE) {
    level.push(y);
  }

  for (let y = Math.max(low, end + RISE); y < start; y += RISE) {
    gliding.push(y);
  }

  // A swing may start by coming down, from a pad held higher than the arm can reach over the way; never end by going up.
  return [
    ...[...level, top].map((y) => {
      return { start: y, end: y };
    }),
    ...(end > top ? [] : [...gliding, start]).map((y) => {
      return { start: y, end };
    }),
  ].filter((one) => {
    return one.end >= to.y - 1e-6;
  });
};

export { heights };
