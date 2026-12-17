import type { Placement, Point, Quaternion } from 'arm/protocol';

import { axes } from './axes';
import { NUMBERS } from './numbers';
import { along, dot, link } from './vectors';

/**
 * How much room the pad has left before it stops pressing on `goal` (D274,
 * D286), in metres, below 0 once it has none: the least, over the corners
 * of the pad's face, of how far each is inside the edges of the case's face
 * it faces most and within the cup's stroke of it either way.
 */
const clearance = ({
  pad,
  goal,
}: {
  pad: { at: Point; quaternion: Quaternion };
  goal: Placement;
}) => {
  const normal = link(pad.quaternion, NUMBERS.tool.normal);
  const [wide, deep] = NUMBERS.housing.half;
  const own = axes(goal.quaternion);
  const faces = own.flatMap((axis, index) => {
    return [1, -1].map((sign) => {
      return { index, sign, facing: -sign * dot(axis, normal) };
    });
  });
  const face = faces.reduce((best, one) => {
    return one.facing > best.facing ? one : best;
  });
  const centre = along(
    [goal.at, own[face.index]],
    [1, (face.sign * goal.size[face.index]) / 2]
  );

  return Math.min(
    ...[-1, 1].flatMap((side) => {
      return [-1, 1].flatMap((end) => {
        const corner = along(
          [pad.at, link(pad.quaternion, [0, side * wide, end * deep])],
          [1, 1]
        );
        const off = along([corner, centre], [1, -1]);

        return own.map((axis, index) => {
          const reach =
            index === face.index ? NUMBERS.stroke : goal.size[index] / 2;

          return reach - Math.abs(dot(off, axis));
        });
      });
    })
  );
};

/** Whether the pad presses on `goal`: every corner of its face over the case's face and within the stroke of it (D286). */
const pressing = (given: Parameters<typeof clearance>[0]) => {
  return clearance(given) >= 0;
};

export { clearance, pressing };
