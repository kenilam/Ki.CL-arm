import { TURNED } from './constants';

const turning = (facing: [number, number], share: number) => {
  return facing[0] + (facing[1] - facing[0]) * Math.min(1, share / TURNED);
};

export { turning };
