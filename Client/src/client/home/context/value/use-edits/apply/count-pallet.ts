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

  if (pile.locked(target)) {
    return { reason: 'moving' };
  }

  return {
    message: {
      type: 'place',
      edit,
      target: {
        id,
        at: target.at,
        to: target.to,
        cases: pile.recount({
          id,
          seed: target.seed,
          cases: target.cases,
          count,
        }),
        count,
        queue: [],
        seed: target.seed,
      },
    },
  };
};

export { countPallet };
