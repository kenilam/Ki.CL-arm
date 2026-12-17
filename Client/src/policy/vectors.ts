import type { Point, Quaternion } from 'arm/protocol';

import { axes } from './axes';

/** The sum of `directions`, each times its amount. */
const along = (directions: Point[], amounts: number[]) => {
  return directions.reduce(
    (sum, direction, index) => {
      return {
        x: sum.x + direction.x * amounts[index],
        y: sum.y + direction.y * amounts[index],
        z: sum.z + direction.z * amounts[index],
      };
    },
    { x: 0, y: 0, z: 0 }
  );
};

const dot = (one: Point, other: Point) => {
  return one.x * other.x + one.y * other.y + one.z * other.z;
};

const distance = (one: Point, other: Point) => {
  return Math.hypot(one.x - other.x, one.y - other.y, one.z - other.z);
};

/** A vector in the pad's link axes, turned into the arm's frame by the pad's `quaternion` as MuJoCo's axes do: the link's x, y and z are the arm's z, x and y. */
const link = (quaternion: Quaternion, [x, y, z]: number[]) => {
  return along(axes(quaternion), [y, z, x]);
};

export { along, distance, dot, link };
