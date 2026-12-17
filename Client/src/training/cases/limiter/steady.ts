import { MOVE, REST } from './constants';

/** A tick from rest, the joints where their targets are, with `change` the last change and the policy asking the same again. */
const steady = (change: number[]) => {
  return {
    action: change.map((value, index) => {
      return value / MOVE[index];
    }),
    target: REST,
    change,
    joints: REST,
    slow: false,
  };
};

export { steady };
