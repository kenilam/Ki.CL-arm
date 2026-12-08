import { type Child, childIndex } from 'arm/grid/child';

import * as pile from 'arm/client/home/context/value/pile';
import { CASES } from 'arm/client/home/kinds';

import { slots } from './slots';
import type { Answered, Applied } from './types';

// On a free slot the visitor chose (D117), bound where that slot's station's arm sends its cases (D87).
const addPallet = ({
  change: { at },
  edit,
  floor,
}: {
  change: { type: 'add-pallet'; at: Child };
  edit: number;
  floor: Answered;
}): Applied => {
  const found = slots(floor).find((one) => {
    return childIndex(one.at) === childIndex(at);
  });

  if (!found) {
    return { reason: 'no_slot' };
  }

  return {
    message: {
      type: 'place',
      edit,
      target: pile.pallet({ at, to: found.to, count: CASES }),
    },
  };
};

export { addPallet };
