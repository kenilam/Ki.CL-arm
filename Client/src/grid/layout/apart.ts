import { APART } from './constants';
import { onLine } from './on-line';
import type { Line } from './types';

/**
 * Whether two lines keep apart along their whole run, so a case on one never
 * meets a case on the other: the nearest two points of the belts are at
 * least `APART` from each other.
 */
const apart = (a: Line, b: Line) => {
  const ends = (found: Line) => {
    return [found.start, found.end].map((distance) => {
      return onLine(found, distance);
    });
  };
  const [a0, a1] = ends(a);
  const [b0, b1] = ends(b);

  // The nearest approach of two segments, in the floor plane.
  const gap = (
    p: { x: number; z: number },
    q: { x: number; z: number },
    r: { x: number; z: number },
    s: { x: number; z: number }
  ) => {
    const between = (
      from: { x: number; z: number },
      to: { x: number; z: number },
      point: { x: number; z: number }
    ) => {
      const dx = to.x - from.x;
      const dz = to.z - from.z;
      const length = dx * dx + dz * dz || 1;
      const t = Math.min(
        1,
        Math.max(
          0,
          ((point.x - from.x) * dx + (point.z - from.z) * dz) / length
        )
      );

      return Math.hypot(from.x + dx * t - point.x, from.z + dz * t - point.z);
    };
    const cross = (
      o: { x: number; z: number },
      u: { x: number; z: number },
      v: { x: number; z: number }
    ) => {
      return (u.x - o.x) * (v.z - o.z) - (u.z - o.z) * (v.x - o.x);
    };
    const meets =
      cross(p, q, r) * cross(p, q, s) < 0 &&
      cross(r, s, p) * cross(r, s, q) < 0;

    return meets
      ? 0
      : Math.min(
          between(p, q, r),
          between(p, q, s),
          between(r, s, p),
          between(r, s, q)
        );
  };

  return gap(a0, a1, b0, b1) >= APART;
};

export { apart };
