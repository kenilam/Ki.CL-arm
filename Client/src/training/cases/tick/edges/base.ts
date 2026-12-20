import { begin, type Goal, type Reading, yawed } from 'arm/policy';
import type { Placement } from 'arm/protocol';

import type { Chain } from 'arm/training/cases/tick/types';

const CASE: Placement = {
  id: 'c1',
  size: [0.6, 0.4, 0.35],
  at: { x: 0, y: 0.2, z: 1.4 },
  quaternion: yawed(0),
};
const SPOT = { at: CASE.at, size: CASE.size, yaw: 0 };
const TAKE: Goal = { stage: 'case', case: CASE.id, spot: SPOT, known: [] };
const CARRY: Goal = { ...TAKE, stage: 'carrying' };

const above = (height: number) => {
  return {
    at: { ...CASE.at, y: CASE.at.y + CASE.size[1] / 2 + height },
    quaternion: { x: Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 },
  };
};

const twice = ({
  readings: [first, second = first],
  goal,
  numbers: [one, other = one],
  carried = begin(first),
}: {
  readings: Reading[];
  goal: Goal;
  numbers: number[][];
  carried?: Chain['carried'];
}): Chain => {
  return {
    slow: false,
    carried,
    ticks: [
      { reading: first, goal, numbers: one },
      { reading: second, goal, numbers: other },
    ],
  };
};

export { above, CARRY, CASE, TAKE, twice };
