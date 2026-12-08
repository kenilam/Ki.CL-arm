import { type Child, childIndex } from 'arm/grid/child';

import * as pile from 'arm/client/home/context/value/pile';

import { slots } from './slots';
import type { Answered, Applied } from './types';

// One pallet to a free slot where a new one could stand (D117, D121), bound where that slot's arm sends its cases as one added there is; it keeps its count, and takes its new slot's id and pile (D113). One an arm works, with cases queued or leaving, stays.
const movePallet = ({
  change: { at, id },
  edit,
  floor,
}: {
  change: { type: 'move-pallet'; id: string; at: Child };
  edit: number;
  floor: Answered;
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

  const placed = pile.pallet({ at, to: found.to, count: target.cases.length });

  return {
    message: {
      type: 'move',
      edit,
      moves: [{ from: id, target: { ...placed, count: target.count } }],
    },
  };
};

export { movePallet };
