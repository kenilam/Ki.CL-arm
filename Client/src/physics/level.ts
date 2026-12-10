import type { Box, Placement, Point } from 'arm/protocol';

import { lying } from './lying';

/**
 * The box square to the floor round a case at `placement`, turned about the
 * vertical: its own sizes, the one along the axis that stands up as its
 * height, when it lies on a face; the box round it otherwise.
 */
const level = ({ id, size, at, quaternion }: Placement): Box => {
  const { axes, flat } = lying({ size, quaternion });
  const box = (half: Point, yaw: number) => {
    return {
      id,
      min: { x: at.x - half.x, y: at.y - half.y, z: at.z - half.z },
      max: { x: at.x + half.x, y: at.y + half.y, z: at.z + half.z },
      yaw,
    };
  };

  if (!flat) {
    const reach = (key: keyof Point) => {
      return axes.reduce((sum, axis, index) => {
        return sum + (Math.abs(axis[key]) * size[index]) / 2;
      }, 0);
    };

    return box({ x: reach('x'), y: reach('y'), z: reach('z') }, 0);
  }

  const [w, h, d] = flat.size;

  return box({ x: w / 2, y: h / 2, z: d / 2 }, flat.yaw);
};

export { level };
