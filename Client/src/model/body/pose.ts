import type { Box, Joints } from 'arm/protocol';
import * as capsules from 'arm/model/capsules';
import { HOUSING } from 'arm/model/housing';
import { bearing, forward, turn } from 'arm/model/kinematics';
import type { Rect } from 'arm/model/rect';

import { bounds } from './bounds';
import { into, type Parts } from './into';
import { meets } from './meets';
import { touches } from './touches';
import type { Carried } from './types';

/** The arm at `joints`, carrying `carried`: a box round all of it, and a test of whether it comes within `margin` of a solid. Work it out once for a pose and test as many solids as needed against it. */
const pose = (joints: Joints, carried: Carried | undefined, margin: number) => {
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

  // A box round the whole arm and its load, so solids nowhere near it can skip the finer tests.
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
  const box = bounds(spans, margin);
  const test = (parts: Parts, solid: Box) => {
    return (
      parts.shapes.some((capsule) => {
        return touches(capsule, solid, margin);
      }) ||
      meets(parts.gripper, pad.y, top, solid, margin) ||
      (!!parts.load &&
        !!carried &&
        meets(parts.load, pad.y - carried.size[1], pad.y, solid, margin))
    );
  };
  // A turned solid is met in its own frame, with the arm turned back about it.
  const meet = (solid: Box) => {
    const parts = { shapes, gripper, load };

    return solid.yaw
      ? test(into(parts, solid), { ...solid, yaw: 0 })
      : test(parts, solid);
  };

  return { box, meet };
};

export { pose };
