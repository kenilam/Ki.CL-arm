import type { Box } from 'arm/protocol';
import { childCentre } from 'arm/grid/child';
import { centre } from 'arm/grid/hex';
import { extent } from 'arm/station/world';

import { BASE } from './constants';
import { pallets } from './pallets';
import type { Room } from './types';

const shift = ({ id, min, max }: Box, x: number, z: number): Box => {
  return {
    id,
    min: { x: min.x + x, y: min.y, z: min.z + z },
    max: { x: max.x + x, y: max.y, z: max.z + z },
  };
};

/** Everything an obstacle may not stand in, on the floor's frame, each by an id of its own: each arm's base, by its arm, every pallet and case, and the other obstacles. */
const solids = (
  {
    stations,
    targets,
    obstacles,
  }: Pick<Room, 'obstacles' | 'stations' | 'targets'>,
  except: string
) => {
  const bases = stations.map(({ arm, hex }) => {
    const { x, z } = centre(hex);

    return {
      id: arm,
      min: { x: x - BASE, y: 0, z: z - BASE },
      max: { x: x + BASE, y: 1, z: z + BASE },
    };
  });
  const cases = [
    ...stations.flatMap(({ hex, cases: own }) => {
      const { x, z } = centre(hex);

      return own.map((one) => {
        return shift({ id: one.id, ...extent(one) }, x, z);
      });
    }),
    ...targets.flatMap((target) => {
      const { x, z } = childCentre(target.at);

      return target.cases.map((one) => {
        return shift({ id: one.id, ...extent(one) }, x, z);
      });
    }),
  ];

  return [
    ...bases,
    ...pallets({ stations, targets }),
    ...cases,
    ...obstacles.filter(({ id }) => {
      return id !== except;
    }),
  ];
};

export { solids };
