import type { Layout } from 'arm/grid/layout';
import type { Refusal } from 'arm/station/spec';

import { ending } from './ending';
import { order } from './order';
import { pickUp } from './pick-up';
import { settle } from './settle';
import { toward } from './toward';
import type { Bound, Progress, Reserved } from './types';

/** Each case in the way of `target`, then `target` itself, picked up and taken where it's bound; or the first that can't be. */
const unstack = (
  layout: Layout,
  target: string,
  progress: Progress,
  bound: (id: string) => Bound,
  reserved: Reserved
): Refusal | null => {
  const chain = order(progress.cell, target);

  for (const [index, id] of chain.entries()) {
    const reach = pickUp(layout, progress, id);

    if ('blocked' in reach) {
      return {
        id,
        reason: 'reach',
        to: toward(bound(id)),
        across: reach.blocked(),
      };
    }

    const refused = settle(
      layout,
      target,
      progress,
      reach.own,
      bound(id),
      [...chain.slice(index + 1), ...Object.keys(reserved)],
      ending(reach.waypoints, 'pick')
    );

    if (refused) {
      return refused;
    }
  }

  return null;
};

export { unstack };
