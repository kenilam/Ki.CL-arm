import type { Solid } from 'arm/trial/home/workspace/context/solid';

import type { Rect } from './rect';
import type { Carried, Shape } from './types';

// A box round the whole arm and its load first: most solids, the cases
// on the pallets among them, are nowhere near and skip the finer tests.
const near = (
  { capsules, gripper, load, pad, top }: Shape,
  carried: Carried | undefined,
  solids: Solid[],
  margin: number
) => {
  const reach = (rect: Rect) => {
    return Math.hypot(rect.half[0], rect.half[1]);
  };
  const spans = [
    ...capsules.flatMap(({ from, to, radius }) => {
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

  return solids.filter(({ min, max }) => {
    return (
      min.x < bounds.max.x &&
      max.x > bounds.min.x &&
      min.y < bounds.max.y &&
      max.y > bounds.min.y &&
      min.z < bounds.max.z &&
      max.z > bounds.min.z
    );
  });
};

export { near };
