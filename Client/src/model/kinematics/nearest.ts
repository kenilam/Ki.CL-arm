import { shortest } from './shortest';

/** Shortest turn of the pad from one roll to another, in `[-π/2, π/2]`: half a turn round lines it up the same. */
const nearest = (from: number, to: number) => {
  return shortest(2 * from, 2 * to) / 2;
};

export { nearest };
