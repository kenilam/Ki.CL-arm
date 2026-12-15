import type { Box, Point } from 'arm/protocol';

// The eight corners of a box, turned by its yaw about its middle.
const box = ({ max, min, yaw = 0 }: Box): Point[] => {
  const middle = { x: (min.x + max.x) / 2, z: (min.z + max.z) / 2 };
  const half = { x: (max.x - min.x) / 2, z: (max.z - min.z) / 2 };
  const [cos, sin] = [Math.cos(yaw), Math.sin(yaw)];

  return [-1, 1].flatMap((x) => {
    return [-1, 1].flatMap((z) => {
      return [min.y, max.y].map((y) => {
        return {
          x: middle.x + x * half.x * cos + z * half.z * sin,
          y,
          z: middle.z - x * half.x * sin + z * half.z * cos,
        };
      });
    });
  });
};

export { box };
