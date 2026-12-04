import * as hex from 'arm/grid/hex';
import * as layout from 'arm/grid/layout';

import { useHomeContext } from 'arm/client/home/context';

import { useStationContext } from 'arm/client/home/stage/scene/stations/station/context';

const useWaiting = () => {
  const { targets } = useHomeContext();
  const { station } = useStationContext();

  return targets
    .filter(({ at, claimed }) => {
      return (
        claimed === null && hex.index(at.parent) === hex.index(station.hex)
      );
    })
    .flatMap(({ at, cases }) => {
      const [x, y, z] = layout.slot(at.slot);

      return cases.map((spec) => {
        return {
          spec,
          pose: {
            at: { x: spec.at.x + x, y: spec.at.y + y, z: spec.at.z + z },
            yaw: spec.yaw,
          },
        };
      });
    });
};

export { useWaiting };
