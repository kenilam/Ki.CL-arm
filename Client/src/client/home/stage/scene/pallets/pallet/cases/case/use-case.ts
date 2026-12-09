import { childCentre } from 'arm/grid/child';
import type { Case } from 'arm/station/spec';

import { useHomeContext } from 'arm/client/home/context';

import { useQueue } from 'arm/client/home/stage/scene/use-queue';
import { useCarried } from 'arm/client/home/stage/scene/pallets/pallet/use-carried';

// A case on a pallet no arm has taken, where the pallet stands, outlined and moved with it (D121, D161).
const useCase = ({ id }: Pick<Case, 'id'>) => {
  const { targets } = useHomeContext();
  const target = targets.find(({ cases }) => {
    return cases.some((one) => {
      return one.id === id;
    });
  });
  const spec = target?.cases.find((one) => {
    return one.id === id;
  });
  const { highlight, ...handlers } = useQueue({
    aside: () => {
      return null;
    },
    id,
  });
  const at = target ? childCentre(target.at) : { x: 0, z: 0 };

  return {
    selection: target?.id,
    follow: useCarried({ id: target?.id ?? '' }),
    highlight,
    handlers,
    spec,
    pose: () => {
      return spec
        ? {
            at: { x: spec.at.x + at.x, y: spec.at.y, z: spec.at.z + at.z },
            yaw: spec.yaw,
          }
        : null;
    },
  };
};

export { useCase };
