import type { Placement, Point, Quaternion } from 'arm/protocol';

import { DRIFT } from './constants';

/** `v` turned by `quaternion`. */
const turned = ({ x, y, z, w }: Quaternion, v: Point): Point => {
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

const lying = ({
  size,
  quaternion,
}: Pick<Placement, 'size' | 'quaternion'>) => {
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

  if (up < 0) {
    return { axes, flat: null };
  }

  const [along, across] = [0, 1, 2].filter((index) => {
    return index !== up;
  });

  return {
    axes,
    flat: {
      size: [size[along], size[up], size[across]] as Placement['size'],
      // A turn about the vertical by `yaw` takes the x axis to (cos, 0, -sin).
      yaw: Math.atan2(-axes[along].z, axes[along].x),
    },
  };
};

export { lying };
