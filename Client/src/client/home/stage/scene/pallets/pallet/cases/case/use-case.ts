import { childCentre } from 'arm/grid/child';
import { centre, index } from 'arm/grid/hex';
import type { Case } from 'arm/station/spec';

import { useHomeContext } from 'arm/client/home/context';

import { useQueue } from 'arm/client/home/stage/scene/use-queue';
import { useCarried } from 'arm/client/home/stage/scene/pallets/pallet/use-carried';

// A case on a pallet no arm has taken, where the pallet stands, outlined and moved with it (D121, D161). The arm in the pallet's cell holds its pile, and draws where each case came to rest (D178).
const useCase = ({ id }: Pick<Case, 'id'>) => {
  const { cells, stations, targets } = useHomeContext();
  const target = targets.find(({ cases }) => {
    return cases.some((one) => {
      return one.id === id;
    });
  });
  const station = stations.find(({ hex }) => {
    return !!target && index(hex) === index(target.at.parent);
  });
  const held = () => {
    return station
      ? cells.current.get(station.arm)?.cases.find((one) => {
          return one.id === id;
        })
      : undefined;
  };
  const planned = target?.cases.find((one) => {
    return one.id === id;
  });
  const { highlight, ...handlers } = useQueue({
    aside: () => {
      return null;
    },
    id,
  });
  const at = target ? childCentre(target.at) : { x: 0, z: 0 };
  const cell = station ? centre(station.hex) : { x: 0, z: 0 };

  return {
    selection: target?.id,
    follow: useCarried({ id: target?.id ?? '' }),
    highlight,
    handlers,
    spec: held() ?? planned,
    pose: () => {
      const now = held();

      if (now) {
        return {
          at: { x: now.at.x + cell.x, y: now.at.y, z: now.at.z + cell.z },
          yaw: now.yaw,
        };
      }

      return planned
        ? {
            at: {
              x: planned.at.x + at.x,
              y: planned.at.y,
              z: planned.at.z + at.z,
            },
            yaw: planned.yaw,
          }
        : null;
    },
  };
};

export { useCase };
