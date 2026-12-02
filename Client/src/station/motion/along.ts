import type { Point } from 'arm/protocol';

/** The point `distance` along the line from `from` to `to`, stopping at `to`. */
const along = (from: Point, to: Point, distance: number): Point => {
  const length = Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);
  const share = length ? Math.min(1, distance / length) : 1;

  return {
    x: from.x + (to.x - from.x) * share,
    y: from.y + (to.y - from.y) * share,
    z: from.z + (to.z - from.z) * share,
  };
};

export { along };
