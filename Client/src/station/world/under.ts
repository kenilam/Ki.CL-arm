import type { World } from 'arm/station/spec';

import { cases } from './cases';
import { GRAZE, LEVEL } from './constants';
import { extent } from './extent';
import { shared } from './shared';

/** The cases `id` rests on: under it, their tops at its underside. */
const under = (state: World, id: string) => {
  const own = state.cases[id];

  if (!own) {
    return [];
  }

  const box = extent(own);

  return cases(state).filter((other) => {
    return (
      other.id !== id &&
      shared(extent(other), box) > GRAZE &&
      Math.abs(extent(other).max.y - box.min.y) < LEVEL
    );
  });
};

export { under };
