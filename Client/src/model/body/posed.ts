import type { Box, Joints } from 'arm/protocol';

import { pose } from './pose';
import type { Carried } from './types';

/** The solids near the arm at `joints`, and a test of whether it meets one: most solids, the cases on the pallets among them, are nowhere near and skip the finer tests. */
const posed = (
  joints: Joints,
  carried: Carried | undefined,
  solids: Box[],
  margin: number
) => {
  const { box, meet } = pose(joints, carried, margin);
  const near = solids.filter(({ min, max }) => {
    return (
      min.x < box.max.x &&
      max.x > box.min.x &&
      min.y < box.max.y &&
      max.y > box.min.y &&
      min.z < box.max.z &&
      max.z > box.min.z
    );
  });

  return { meet, near };
};

export { posed };
