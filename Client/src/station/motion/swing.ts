import type { Point } from 'arm/protocol';

import { arc } from './arc';
import { line } from './line';

/**
 * The swing from above `from` to above `to`, gliding from the one's height
 * to the other's while it turns: straight round on an arc, or with the case
 * tucked in to `tuck` from the base first, turned there, and reached out
 * again, as a palletising arm pulls its load in to turn past something.
 */
const swing = (
  from: Point,
  to: Point,
  way: 1 | -1,
  tuck: number | null
): Point[] => {
  if (tuck === null) {
    return arc(from, to, way);
  }

  const inward = (point: Point): Point => {
    const reach = Math.hypot(point.x, point.z);
    const share = Math.min(1, tuck / reach);

    return { x: point.x * share, y: point.y, z: point.z * share };
  };
  const [a, b] = [inward(from), inward(to)];

  return [
    ...line(from, a),
    ...arc(a, b, way).slice(1),
    ...line(b, to).slice(1),
  ];
};

export { swing };
