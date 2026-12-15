import { ending } from './ending';
import { order } from './order';
import { pickUp } from './pick-up';
import { settle } from './settle';
import type { Move, Progress, Refusal } from './types';

const unstack = (
  target: string,
  progress: Progress,
  bound: (id: string) => Move['to'],
  reserved: string[]
): Refusal | null => {
  const chain = order(progress.cell, target);

  for (const [index, id] of chain.entries()) {
    const reach = pickUp(progress, id);

    if ('blocked' in reach) {
      return { id, reason: 'reach', across: reach.blocked() };
    }

    const refused = settle(
      target,
      progress,
      reach.own,
      bound(id),
      [...chain.slice(index + 1), ...reserved],
      ending(reach.waypoints, 'pick')
    );

    if (refused) {
      return refused;
    }
  }

  return null;
};

export { unstack };
