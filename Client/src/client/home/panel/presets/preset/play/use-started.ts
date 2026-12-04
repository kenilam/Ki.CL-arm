import { childIndex } from 'arm/grid/child';

import { useFloorContext } from 'arm/client/home/context';

// Whether the floor has moved on from how the playing preset starts: a case queued or held, or a pallet with fewer cases than it began with.
const useStarted = () => {
  const { setup, targets } = useFloorContext();

  return (
    !!setup &&
    setup.preset.pallets.some(({ at, count }) => {
      const target = targets.find(({ id }) => {
        return id === childIndex(at);
      });

      return (
        !target ||
        target.cases.length < count ||
        target.queue.length > 0 ||
        target.claimed !== null
      );
    })
  );
};

export { useStarted };
