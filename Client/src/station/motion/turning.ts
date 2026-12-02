import { TURNED } from './constants';

/** The pad's heading `share` of the way along a move from `facing[0]` to `facing[1]`. */
const turning = (facing: [number, number], share: number) => {
  return facing[0] + (facing[1] - facing[0]) * Math.min(1, share / TURNED);
};

export { turning };
