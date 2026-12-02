import * as hex from 'arm/grid/hex';
import * as layout from 'arm/grid/layout';

import { useFloorContext } from 'arm/client/home/context';

import { useStationContext } from 'arm/client/home/stage/scene/stations/station/context';

// Cases on this cell's pallets that no arm has claimed yet: they stand where the board says, round their pallet's slot.
const useWaiting = () => {
  const { targets } = useFloorContext();
  const { station } = useStationContext();

  return targets
    .filter(({ at, claimed }) => {
      return (
        claimed === null && hex.index(at.parent) === hex.index(station.hex)
      );
    })
    .flatMap(({ at, cases }) => {
      const [x, y, z] = layout.slot(at.slot);

      return cases.map((own) => {
        return {
          own,
          pose: {
            at: { x: own.at.x + x, y: own.at.y + y, z: own.at.z + z },
            yaw: own.yaw,
          },
        };
      });
    });
};

export { useWaiting };
