import type { Joints, Point } from 'arm/protocol';

import * as arm from 'arm/model/arm';
import type { Vector } from 'arm/model/description';
import * as chain from 'arm/model/description/chain';

type Frame = { origin: Point; x: Point; y: Point; z: Point };

const add = (a: Point, b: Point, scale: number): Point => {
  return { x: a.x + b.x * scale, y: a.y + b.y * scale, z: a.z + b.z * scale };
};

const frames = (joints: Joints) => {
  const placed = chain.frames({
    description: arm.MODEL,
    values: arm.values(joints),
  });

  return Object.fromEntries(
    Object.entries(placed).map(([name, matrix]) => {
      return [
        name,
        {
          origin: chain.toArm([matrix[3], matrix[7], matrix[11]]),
          x: chain.toArm([matrix[0], matrix[4], matrix[8]]),
          y: chain.toArm([matrix[1], matrix[5], matrix[9]]),
          z: chain.toArm([matrix[2], matrix[6], matrix[10]]),
        },
      ];
    })
  ) as Record<string, Frame>;
};

const aim = ({
  frame,
  direction: [x, y, z],
}: {
  frame: Frame;
  direction: Vector;
}) => {
  return add(
    add(add({ x: 0, y: 0, z: 0 }, frame.x, x), frame.y, y),
    frame.z,
    z
  );
};

const place = ({ frame, point }: { frame: Frame; point: Vector }) => {
  return add(aim({ frame, direction: point }), frame.origin, 1);
};

export { aim, frames, place };
export type { Frame };
