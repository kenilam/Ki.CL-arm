// Protocol
import type { Joints, Point } from 'arm/protocol';

// Model
import { MODEL, values } from 'arm/model/arm';
import type { Vector } from 'arm/model/description';
import { frames as placed, toArm } from 'arm/model/description/forward';

/** A link's origin and its URDF x, y and z directions, in the arm's frame. */
type Frame = { origin: Point; x: Point; y: Point; z: Point };

const add = (a: Point, b: Point, scale = 1): Point => {
  return {
    x: a.x + b.x * scale,
    y: a.y + b.y * scale,
    z: a.z + b.z * scale,
  };
};

/** Every link's frame for a set of joint angles, by the URDF's link names. */
const frames = (joints: Joints) => {
  return Object.fromEntries(
    Object.entries(placed(MODEL, values(joints))).map(([name, matrix]) => {
      return [
        name,
        {
          origin: toArm([matrix[3], matrix[7], matrix[11]]),
          x: toArm([matrix[0], matrix[4], matrix[8]]),
          y: toArm([matrix[1], matrix[5], matrix[9]]),
          z: toArm([matrix[2], matrix[6], matrix[10]]),
        },
      ];
    })
  ) as Record<string, Frame>;
};

/** A point given in a frame's own axes, in the arm's frame. */
const place = (frame: Frame, [x, y, z]: Vector): Point => {
  return add(add(add(frame.origin, frame.x, x), frame.y, y), frame.z, z);
};

/** A direction given in a frame's own axes, in the arm's frame. */
const aim = (frame: Frame, [x, y, z]: Vector): Point => {
  return add(
    add({ x: frame.x.x * x, y: frame.x.y * x, z: frame.x.z * x }, frame.y, y),
    frame.z,
    z
  );
};

export { aim, frames, place };
export type { Frame, Vector };
