import type { World } from 'arm/trial/home/workspace/context/spec';

import { cases } from './cases';
import { GRAZE, LEVEL } from './constants';
import { extent } from './extent';
import { shared } from './shared';

/**
 * The cases in the way of lifting `id` straight up: every case over any part
 * of it, higher first, so each is clear by its turn.
 */
const over = (state: World, id: string) => {
  const own = state.cases[id];

  if (!own) {
    return [];
  }

  const box = extent(own);

  return cases(state)
    .filter((other) => {
      return (
        other.id !== id &&
        shared(extent(other), box) > GRAZE &&
        extent(other).min.y > box.max.y - LEVEL
      );
    })
    .sort((a, b) => {
      return b.at.y - a.at.y;
    });
};

export { over };
