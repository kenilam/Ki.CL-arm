import type { Box, Joints } from 'arm/protocol';
import * as capsules from 'arm/model/capsules';
import { HOUSING } from 'arm/model/housing';
import { bearing, forward, turn } from 'arm/model/kinematics';
import type { Rect } from 'arm/model/rect';

import { meets } from './meets';
import { touches } from './touches';
import type { Carried } from './types';

/** The solids near the arm at `joints`, and a test of whether it meets one. */
const posed = (
  joints: Joints,
  carried: Carried | undefined,
  solids: Box[],
  margin: number
) => {
  const pad = forward(joints);
  const facing = bearing(joints);
  const shapes = capsules.posed(joints);

  const gripper: Rect = {
    x: pad.x,
    z: pad.z,
    half: HOUSING.half,
    yaw: facing,
  };
  const top = pad.y + HOUSING.rise;

  const shift = carried && turn(carried.offset, facing);
  const load: Rect | undefined = carried &&
    shift && {
      x: pad.x + shift.x,
      z: pad.z + shift.z,
      half: [carried.size[0] / 2, carried.size[2] / 2],
      yaw: facing + carried.yaw,
    };

  // A box round the whole arm and its load first: most solids, the cases
  // on the pallets among them, are nowhere near and skip the finer tests.
  const reach = (rect: Rect) => {
    return Math.hypot(rect.half[0], rect.half[1]);
  };
  const spans = [
    ...shapes.flatMap(({ from, to, radius }) => {
      return [
        { point: from, radius },
        { point: to, radius },
      ];
    }),
    { point: pad, radius: reach(gripper) },
    { point: { ...pad, y: top }, radius: reach(gripper) },
    ...(load && carried
      ? [{ point: { ...pad, y: pad.y - carried.size[1] }, radius: reach(load) }]
      : []),
  ];
  const low = (axis: 'x' | 'y' | 'z') => {
    return (
      Math.min(
        ...spans.map(({ point, radius }) => {
          return point[axis] - radius;
        })
      ) - margin
    );
  };
  const high = (axis: 'x' | 'y' | 'z') => {
    return (
      Math.max(
        ...spans.map(({ point, radius }) => {
          return point[axis] + radius;
        })
      ) + margin
    );
  };
  const bounds = {
    min: { x: low('x'), y: low('y'), z: low('z') },
    max: { x: high('x'), y: high('y'), z: high('z') },
  };
  const near = solids.filter(({ min, max }) => {
    return (
      min.x < bounds.max.x &&
      max.x > bounds.min.x &&
      min.y < bounds.max.y &&
      max.y > bounds.min.y &&
      min.z < bounds.max.z &&
      max.z > bounds.min.z
    );
  });

  const meet = (solid: Box) => {
    return (
      shapes.some((capsule) => {
        return touches(capsule, solid, margin);
      }) ||
      meets(gripper, pad.y, top, solid, margin) ||
      (!!load &&
        !!carried &&
        meets(load, pad.y - carried.size[1], pad.y, solid, margin))
    );
  };

  return { meet, near };
};

export { posed };
