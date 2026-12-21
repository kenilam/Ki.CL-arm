import { REST } from './constants';

/** A tick from rest, the joints where their targets are, with `change` the last change and the policy asking to keep its speed (D377). */
const steady = (change: number[]) => {
  return {
    action: change.map(() => {
      return 0;
    }),
    target: REST,
    change,
    joints: REST,
    slow: false,
  };
};

export { steady };
