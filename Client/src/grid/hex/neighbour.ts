import { STEPS } from './constants';
import type { Hex, Side } from './types';

const neighbour = ({ q, r }: Hex, side: Side): Hex => {
  return {
    q: q + STEPS[side].q,
    r: r + STEPS[side].r,
  };
};

export { neighbour };
