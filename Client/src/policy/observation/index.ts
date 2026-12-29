import { goal } from './goal';
import { own } from './own';
import type { Given } from './types';

/** What the policy reads before the rays (D268, D278): the arm's own state, then the goal, 50 numbers for the `arm` model. The rays follow it. */
const observe = (given: Given) => {
  return [...own(given), ...goal(given)];
};

export { flat, heading } from './heading';
export { rays } from './rays';
export { observe };
export type { Given };
