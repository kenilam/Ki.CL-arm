import type { Target } from 'arm/hub';

// Why a pallet's count can't change, or null while it can: no arm holds it, it isn't leaving and nothing on it is queued. Where its cases are bound, and how many have left, doesn't matter (D153).
const locked = ({ claimed, leaving, queue }: Target) => {
  if (leaving) {
    return 'leaving' as const;
  }

  if (claimed) {
    return 'held' as const;
  }

  if (queue.length) {
    return 'queued' as const;
  }

  return null;
};

export { locked };
