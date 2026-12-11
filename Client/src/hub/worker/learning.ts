import { GROW } from './constants';
import type { Learning } from './types';

/** Nothing learned yet: no cap, so every unit runs (D187). */
const learning = (): Learning => {
  return { arms: Infinity, over: 0, under: 0, wait: GROW, trial: 0 };
};

export { learning };
