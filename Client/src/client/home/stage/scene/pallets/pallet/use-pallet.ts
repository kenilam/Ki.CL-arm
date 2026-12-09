import { childCentre } from 'arm/grid/child';
import { PALLET } from 'arm/grid/layout';

import { useHomeContext } from 'arm/client/home/context';

import { useMove } from 'arm/client/home/stage/scene/use-move';
import { useSaid } from 'arm/client/home/stage/scene/use-said';

import { useCarried } from './use-carried';

// A pallet is moved by dragging it, its cases with it (D121); while no arm has taken it, its cases are drawn with it (D161). A drag it keeps where it is says why over its pile (D164).
const usePallet = ({ id }: { id: string }) => {
  const { targets } = useHomeContext();
  const target = targets.find((one) => {
    return one.id === id;
  });
  const at = target ? childCentre(target.at) : { x: 0, z: 0 };

  useSaid({
    at: (point) => {
      const top = Math.max(
        PALLET.size[1],
        ...(target?.cases ?? []).map((one) => {
          return one.at.y + one.size[1] / 2;
        })
      );

      point.set(at.x, top, at.z);

      return !!target;
    },
    id,
  });

  return {
    follow: useCarried({ id }),
    handlers: useMove({ from: at, id, kind: 'pallet' }),
    position: target ? ([at.x, 0, at.z] as [number, number, number]) : null,
    waiting: target?.claimed === null,
  };
};

export { usePallet };
