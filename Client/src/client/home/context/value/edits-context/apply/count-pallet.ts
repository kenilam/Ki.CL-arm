import * as pile from 'arm/client/home/context/value/pile';

import type { Answered, Applied } from './types';

const countPallet = ({
  change: { count, id },
  edit,
  floor: { targets },
}: {
  change: { type: 'count-pallet'; id: string; count: number };
  edit: number;
  floor: Answered;
}): Applied => {
  const target = targets.find((one) => {
    return one.id === id;
  });

  if (!target || target.leaving) {
    return { reason: 'gone' };
  }

  if (!pile.untouched(target)) {
    return { reason: 'moving' };
  }

  return {
    message: {
      type: 'place',
      edit,
      target: pile.pallet({ at: target.at, to: target.to, count }),
    },
  };
};

export { countPallet };
