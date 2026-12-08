import type { Target } from 'arm/hub';

import { pallet } from './pallet';

// Why a pallet's count can't change, or null while it can: no arm holds it, it isn't leaving, nothing on it is queued, and it's still the pile its slot builds for that many, which it stops being once a case leaves. Where its cases are bound doesn't matter.
const locked = ({ at, cases, claimed, leaving, queue, to }: Target) => {
  if (leaving) {
    return 'leaving' as const;
  }

  if (claimed) {
    return 'held' as const;
  }

  if (queue.length) {
    return 'queued' as const;
  }

  const built = pallet({ at, to, count: cases.length }).cases;

  return JSON.stringify(built) === JSON.stringify(cases)
    ? null
    : ('started' as const);
};

export { locked };
