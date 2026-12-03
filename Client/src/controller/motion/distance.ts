import type { Point } from 'arm/protocol';

const distance = (a: Point, b: Point) => {
  return Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
};

export { distance };
