import { over } from 'arm/station/world';
import type { World } from 'arm/station/spec';

import { overreached } from './overreached';

/**
 * Every case to move so `id` can be lifted, in order, then `id` itself: the
 * cases on it, and the cases the arm would reach through to get to it, and
 * theirs before them, highest first.
 */
const order = (state: World, id: string): string[] => {
  const chain: string[] = [];
  const visiting = new Set<string>();

  const visit = (current: string) => {
    if (chain.includes(current) || visiting.has(current)) {
      return;
    }

    visiting.add(current);

    const inWay = [
      ...new Set([
        ...over(state, current).map(({ id: other }) => {
          return other;
        }),
        ...overreached(state, current),
      ]),
    ].sort((a, b) => {
      return state.cases[b].at.y - state.cases[a].at.y;
    });

    inWay.forEach(visit);
    chain.push(current);
  };

  visit(id);

  return chain;
};

export { order };
