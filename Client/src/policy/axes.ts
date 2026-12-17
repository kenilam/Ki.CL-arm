import type { Point, Quaternion } from 'arm/protocol';

/** Where `quaternion` turns the arm frame's x, y and z axes, each a direction in that frame. */
const axes = ({ x, y, z, w }: Quaternion): Point[] => {
  return [
    {
      x: 1 - 2 * (y * y + z * z),
      y: 2 * (x * y + z * w),
      z: 2 * (x * z - y * w),
    },
    {
      x: 2 * (x * y - z * w),
      y: 1 - 2 * (x * x + z * z),
      z: 2 * (y * z + x * w),
    },
    {
      x: 2 * (x * z + y * w),
      y: 2 * (y * z - x * w),
      z: 1 - 2 * (x * x + y * y),
    },
  ];
};

export { axes };
