import { type Child, childIndex } from 'arm/grid/child';

import { slots } from './slots';
import type { Applied, Known } from './types';

// One pallet to a free slot where a new one could stand (D117, D121), bound where that slot's arm sends its cases as one added there is. It takes its new slot's id and keeps its count and its cases, with the slot its pile came from, unless that's the slot it lands on (D155). One an arm works, with cases queued or leaving, stays.
const movePallet = ({
  change: { at, id },
  edit,
  floor,
}: {
  change: { type: 'move-pallet'; id: string; at: Child };
  edit: number;
  floor: Known;
}): Applied => {
  const target = floor.targets.find((one) => {
    return one.id === id;
  });

  if (!target) {
    return { reason: 'gone' };
  }

  if (target.claimed || target.leaving || target.queue.length) {
    return { reason: 'working' };
  }

  const found = slots({
    ...floor,
    targets: floor.targets.filter((one) => {
      return one !== target;
    }),
  }).find((one) => {
    return childIndex(one.at) === childIndex(at);
  });

  if (!found) {
    return { reason: 'no_slot' };
  }

  const moved = childIndex(at);
  const seed = target.seed ?? id;

  return {
    message: {
      type: 'move',
      edit,
      moves: [
        {
          from: id,
          target: {
            id: moved,
            at,
            to: found.to,
            cases: target.cases,
            count: target.count,
            queue: [],
            seed: seed === moved ? undefined : seed,
          },
        },
      ],
    },
  };
};

export { movePallet };
