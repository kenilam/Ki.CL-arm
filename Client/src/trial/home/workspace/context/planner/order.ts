import type { World } from 'arm/trial/home/workspace/context/spec';
import { over } from 'arm/trial/home/workspace/context/world';

import { overreached } from './overreached';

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
