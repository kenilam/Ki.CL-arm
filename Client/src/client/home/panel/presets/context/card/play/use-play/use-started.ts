import { childIndex } from 'arm/grid/child';

import { usePresetContext } from 'arm/client/home/panel/presets/context';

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
