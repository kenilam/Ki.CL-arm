import type { Placement, Point } from 'arm/protocol';
import { axes } from 'arm/policy/axes';
import { dot } from 'arm/policy/vectors';

/** How far `point` is from the nearest point of `box`, 0 inside it. */
const near = (point: Point, box: Placement) => {
  const off = {
    x: point.x - box.at.x,
    y: point.y - box.at.y,
    z: point.z - box.at.z,
  };

  return Math.hypot(
    ...axes(box.quaternion).map((axis, index) => {
      const along = dot(off, axis);
      const half = box.size[index] / 2;

      return along - Math.min(Math.max(along, -half), half);
    })
  );
};

/** How tall `box` stands: its size along its own axis nearest the vertical. */
const height = (box: Placement) => {
  const rows = axes(box.quaternion);
  const up = rows.reduce((best, axis, index) => {
    return Math.abs(axis.y) > Math.abs(rows[best].y) ? index : best;
  }, 0);

  return box.size[up];
};

export { height, near };
