import type { Target } from 'arm/hub/board';

/** Whether a pallet stays where it is: an arm holds it, its cases are queued, or it's on its way off, since its plan names its cases where they stand (D113, D164). */
const working = ({
  claimed,
  leaving,
  queue,
}: Pick<Target, 'claimed' | 'leaving' | 'queue'>) => {
  return !!claimed || leaving || queue.length > 0;
};

export { working };
