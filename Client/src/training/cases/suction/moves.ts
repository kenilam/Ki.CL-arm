import { axes, NUMBERS } from 'arm/policy';
import type { Point } from 'arm/protocol';

import { turn } from 'arm/training/cases/turn';
import type { Pad } from './types';

/** The ways the edges move `pad` off a case, each by how far: away along its normal, across and along its face, and tilted about each of its face's sides. A vector in the pad's link axes turns into the arm's frame as MuJoCo's axes do: the link's x, y and z are the arm's z, x and y. */
const moves = (pad: Pad) => {
  const frame = axes(pad.quaternion);
  const link = ([x, y, z]: number[]): Point => {
    const amounts = [y, z, x];

    return frame.reduce(
      (sum, axis, index) => {
        return {
          x: sum.x + axis.x * amounts[index],
          y: sum.y + axis.y * amounts[index],
          z: sum.z + axis.z * amounts[index],
        };
      },
      { x: 0, y: 0, z: 0 }
    );
  };
  const shifted = (direction: Point) => {
    return (by: number) => {
      return {
        ...pad,
        at: {
          x: pad.at.x + direction.x * by,
          y: pad.at.y + direction.y * by,
          z: pad.at.z + direction.z * by,
        },
      };
    };
  };
  const tilted = ([x, y, z]: number[]) => {
    return (by: number) => {
      return {
        ...pad,
        quaternion: turn(pad.quaternion, { x: y, y: z, z: x }, by),
      };
    };
  };

  return {
    stroke: shifted(
      link(
        NUMBERS.tool.normal.map((value) => {
          return -value;
        })
      )
    ),
    across: shifted(link([0, 1, 0])),
    deep: shifted(link([0, 0, 1])),
    'tilt-across': tilted([0, 0, 1]),
    'tilt-deep': tilted([0, 1, 0]),
  };
};

export { moves };
