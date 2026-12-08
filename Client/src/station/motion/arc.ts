import type { Point } from 'arm/protocol';

import { around } from './around';
import { SAMPLE } from './constants';

/**
 * The pad positions along a swing from above `from` to above `to`, turning
 * `way` (1 or -1) round the base: an arc, as the arm turns, with the reach
 * and the height easing between the two.
 */
const arc = (from: Point, to: Point, way: 1 | -1): Point[] => {
  const start = around(from);
  const radius = [Math.hypot(from.x, from.z), Math.hypot(to.x, to.z)];
  let sweep = around(to) - start;

  // The short way or the long way round, as asked.
  while (way > 0 ? sweep < 0 : sweep > 0) {
    sweep += way * Math.PI * 2;
  }
  while (Math.abs(sweep) > Math.PI * 2) {
    sweep -= way * Math.PI * 2;
  }

  const length =
    Math.abs(sweep) * Math.max(...radius) + Math.abs(radius[1] - radius[0]);
  const count = Math.max(1, Math.ceil(length / SAMPLE));

  return Array.from({ length: count + 1 }, (_, index) => {
    const share = index / count;
    const angle = start + sweep * share;
    const reach = radius[0] + (radius[1] - radius[0]) * share;

    const y = from.y + (to.y - from.y) * share;

    return { x: reach * Math.sin(angle), y, z: reach * Math.cos(angle) };
  });
};

export { arc };
