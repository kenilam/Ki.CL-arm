import { clearance } from 'arm/policy';
import type { Placement } from 'arm/protocol';

import type { Pad } from './types';

/** The pad moved by `move` until its clearance on `goal` is `target`, found by halving how far. */
const until = ({
  move,
  goal,
  target,
}: {
  move: (by: number) => Pad;
  goal: Placement;
  target: number;
}) => {
  const left = (by: number) => {
    return clearance({ pad: move(by), goal }) - target;
  };
  let [low, high] = [0, 0.01];

  while (left(high) > 0) {
    high *= 2;
  }

  for (let step = 0; step < 60; step += 1) {
    const middle = (low + high) / 2;

    [low, high] = left(middle) > 0 ? [middle, high] : [low, middle];
  }

  return move((low + high) / 2);
};

export { until };
