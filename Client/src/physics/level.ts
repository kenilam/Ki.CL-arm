import type { Box, Placement, Point } from 'arm/protocol';

import { DRIFT } from './constants';

/** `v` turned by `quaternion`. */
const turned = ({ x, y, z, w }: Placement['quaternion'], v: Point): Point => {
  const t = {
    x: 2 * (y * v.z - z * v.y),
    y: 2 * (z * v.x - x * v.z),
    z: 2 * (x * v.y - y * v.x),
  };

  return {
    x: v.x + w * t.x + (y * t.z - z * t.y),
    y: v.y + w * t.y + (z * t.x - x * t.z),
    z: v.z + w * t.z + (x * t.y - y * t.x),
  };
};

/**
 * The box square to the floor round a case at `placement`, turned about the
 * vertical: its own sizes, the one along the axis that stands up as its
 * height, when it lies on a face; the box round it otherwise.
 */
const level = ({ id, size, at, quaternion }: Placement): Box => {
  const axes = [
    { x: 1, y: 0, z: 0 },
    { x: 0, y: 1, z: 0 },
    { x: 0, y: 0, z: 1 },
  ].map((axis) => {
    return turned(quaternion, axis);
  });
  const up = axes.findIndex(({ y }) => {
    return Math.abs(y) > Math.cos(DRIFT.turn);
  });
  const box = (half: Point, yaw: number) => {
    return {
      id,
      min: { x: at.x - half.x, y: at.y - half.y, z: at.z - half.z },
      max: { x: at.x + half.x, y: at.y + half.y, z: at.z + half.z },
      yaw,
    };
  };

  if (up < 0) {
    const reach = (key: keyof Point) => {
      return axes.reduce((sum, axis, index) => {
        return sum + (Math.abs(axis[key]) * size[index]) / 2;
      }, 0);
    };

    return box({ x: reach('x'), y: reach('y'), z: reach('z') }, 0);
  }

  const [along, across] = [0, 1, 2].filter((index) => {
    return index !== up;
  });

  // A turn about the vertical by `yaw` takes the x axis to (cos, 0, -sin).
  return box(
    { x: size[along] / 2, y: size[up] / 2, z: size[across] / 2 },
    Math.atan2(-axes[along].z, axes[along].x)
  );
};

export { level };
