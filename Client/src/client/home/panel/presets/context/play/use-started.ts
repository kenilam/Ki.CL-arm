import { childIndex } from 'arm/grid/child';

import { useFloorContext } from 'arm/client/home/context';

// A preset the floor still matches has nothing to start over.
const useStarted = () => {
  const { preset, targets } = useFloorContext();

  return (
    !!preset &&
    preset.pallets.some(({ at, count }) => {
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
