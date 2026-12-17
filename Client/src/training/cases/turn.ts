import type { Point, Quaternion } from 'arm/protocol';

/** `quaternion` turned further by `angle` about `axis`, an axis of the frame it turns from. */
const turn = (
  { x, y, z, w }: Quaternion,
  axis: Point,
  angle: number
): Quaternion => {
  const s = Math.sin(angle / 2);
  const [a, b, c, d] = [
    axis.x * s,
    axis.y * s,
    axis.z * s,
    Math.cos(angle / 2),
  ];

  return {
    x: w * a + x * d + y * c - z * b,
    y: w * b - x * c + y * d + z * a,
    z: w * c + x * b - y * a + z * d,
    w: w * d - x * a - y * b - z * c,
  };
};

export { turn };
