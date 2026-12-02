import { DECK } from 'arm/station/constants';
import type { Extent } from 'arm/station/spec';

/** The heights a case can stand at on a pallet, lowest first: its boards, and the top of each case on it. */
const levels = (loaded: Extent[]) => {
  return [
    ...new Set([
      DECK,
      ...loaded.map(({ max }) => {
        return max.y;
      }),
    ]),
  ].sort((a, b) => {
    return a - b;
  });
};

export { levels };
