import { useFollow } from 'arm/client/home/stage/scene/use-follow';

import { useStationContext } from './context';

// A cell's drawings follow its arm's unit while it's moved (D121, D125).
const useCarried = () => {
  const { station } = useStationContext();

  return useFollow({
    follows: ({ unit }) => {
      return unit.cells.some(({ arm }) => {
        return arm === station.arm;
      });
    },
  });
};

export { useCarried };
