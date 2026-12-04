import { childIndex } from 'arm/grid/child';

import { usePresetContext } from 'arm/client/home/panel/context/presets/context';

// A floor that still matches its preset has nothing to start over.
const useStarted = () => {
  const { preset, targets } = usePresetContext();

  return preset.pallets.some(({ at, count }) => {
    const target = targets.find(({ id }) => {
      return id === childIndex(at);
    });

    return (
      !target ||
      target.cases.length < count ||
      target.queue.length > 0 ||
      target.claimed !== null
    );
  });
};

export { useStarted };
