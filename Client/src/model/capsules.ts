import type { Joints, Point } from 'arm/protocol';

import * as arm from 'arm/model/arm';
import * as chain from 'arm/model/description/chain';
import * as matrix from 'arm/model/description/chain/matrix';

type Capsule = { from: Point; to: Point; radius: number };

// URDF has no capsule, so each collision cylinder stands for one.
const posed = (joints: Joints): Capsule[] => {
  const placed = chain.frames({
    description: arm.MODEL,
    values: arm.values(joints),
  });

  return arm.MODEL.links.flatMap(({ name, collision }) => {
    return collision.flatMap((shape) => {
      if (shape.type !== 'cylinder') {
        return [];
      }

      const frame = matrix.multiply(placed[name], matrix.place(shape.origin));
      const end = (sign: number) => {
        return chain.toArm(
          matrix.apply({
            matrix: frame,
            point: [0, 0, (sign * shape.length) / 2],
          })
        );
      };

      return [{ from: end(-1), to: end(1), radius: shape.radius }];
    });
  });
};

export { posed };
export type { Capsule };
