import type { Inbound } from 'arm/hub';

import type { Answered, Applied } from './types';
import { unitAt } from './unit-at';

// An arm or a belt moved with its whole unit, checked before the hub takes it (D121, D125).
const relocate = ({
  change,
  edit,
  floor,
}: {
  change: Omit<Extract<Inbound, { type: 'relocate' }>, 'edit'>;
  edit: number;
  floor: Answered;
}): Applied => {
  const found = unitAt({ ...change, floor });

  return 'reason' in found
    ? { reason: found.reason }
    : { message: { ...change, edit } };
};

export { relocate };
