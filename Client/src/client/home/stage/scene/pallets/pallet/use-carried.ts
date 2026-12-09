import { index } from 'arm/grid/hex';

import { useHomeContext } from 'arm/client/home/context';

import { useFollow } from 'arm/client/home/stage/scene/use-follow';

// A pallet and its cases follow it while it's dragged, and follow the arm's unit that's moved with them (D121, D125).
const useCarried = ({ id }: { id: string }) => {
  const { targets } = useHomeContext();
  const target = targets.find((one) => {
    return one.id === id;
  });

  return useFollow({
    follows: ({ id: moved, kind, unit }) => {
      return (
        (kind === 'pallet' && moved === id) ||
        unit.cells.some(({ hex }) => {
          return !!target && index(hex) === index(target.at.parent);
        })
      );
    },
  });
};

export { useCarried };
