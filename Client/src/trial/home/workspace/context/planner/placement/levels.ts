import type { Extent } from 'arm/trial/home/workspace/context/spec';

import { DECK } from './stability';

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
