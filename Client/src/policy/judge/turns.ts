import type { Placement, Point, Quaternion } from 'arm/protocol';
import { axes } from 'arm/policy/axes';
import { NUMBERS } from 'arm/policy/numbers';
import { dot } from 'arm/policy/vectors';

/** The angle between two directions, or between a direction and either way of another when `either`, from their cross and dot products, which keeps small angles precise in float32. */
const between = (one: Point, other: Point, either = false) => {
  const cosine = dot(one, other);
  const sine = Math.hypot(
    one.y * other.z - one.z * other.y,
    one.z * other.x - one.x * other.z,
    one.x * other.y - one.y * other.x
  );

  return Math.atan2(sine, either ? Math.abs(cosine) : cosine);
};

/** The angle of the turn from one quaternion to the other. */
const apart = (one: Quaternion, other: Quaternion) => {
  const w =
    one.w * other.w + one.x * other.x + one.y * other.y + one.z * other.z;
  const sine = Math.hypot(
    one.w * other.x - one.x * other.w - one.y * other.z + one.z * other.y,
    one.w * other.y + one.x * other.z - one.y * other.w - one.z * other.x,
    one.w * other.z - one.x * other.y + one.y * other.x - one.z * other.w
  );

  return 2 * Math.atan2(sine, Math.abs(w));
};

/** The turn by `yaw` about the vertical, as a case's record is turned. */
const yawed = (yaw: number): Quaternion => {
  return { x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) };
};

/**
 * How far `box` is turned from standing as `spot` has it: the largest, over
 * the spot's axes, of the angle to the box's nearest axis of the same size
 * either way, sizes within a tick's shift counting as the same, so a box
 * turned a half turn about any of its axes, or a quarter where its sides
 * match, stands the same.
 */
const askew = (spot: { size: number[]; yaw: number }, box: Placement) => {
  const own = axes(box.quaternion);

  return Math.max(
    ...axes(yawed(spot.yaw)).map((axis, index) => {
      return Math.min(
        ...own.map((other, at) => {
          return Math.abs(box.size[at] - spot.size[index]) <=
            NUMBERS.judge.shift.distance
            ? between(axis, other, true)
            : Math.PI;
        })
      );
    })
  );
};

export { apart, askew, between, yawed };
