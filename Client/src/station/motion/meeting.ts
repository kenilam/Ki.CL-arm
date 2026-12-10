import type { Joints } from 'arm/protocol';
import * as physics from 'arm/physics';

import type { Carried, Surroundings } from './types';

/**
 * What the arm at `joints` comes near among `surroundings`: `blocked` when
 * it comes near a case, a pallet or a belt it must keep off, and the known
 * obstacles it comes near. In `contact`, going straight into or out of a
 * stack, the gripper and its case pass through their own column, so only
 * the links keep off the stacks. An obstacle the station hasn't seen isn't
 * there for it.
 */
const meeting = ({
  joints,
  carried,
  surroundings: { scratch, obstacles },
  contact,
}: {
  joints: Joints;
  carried: Carried | undefined;
  surroundings: Surroundings;
  contact: boolean;
}) => {
  const known = new Set(
    obstacles.map(({ id }) => {
      return id;
    })
  );
  const met = physics.meets({ world: scratch, joints, carried });

  return {
    blocked: met.some(({ part, near }) => {
      return (
        (near === 'standing' || 'case' in near) && (!contact || part === 'link')
      );
    }),
    obstacles: met.flatMap(({ near }) => {
      return near !== 'standing' &&
        'obstacle' in near &&
        known.has(near.obstacle)
        ? [near.obstacle]
        : [];
    }),
  };
};

export { meeting };
