import type { Box } from 'arm/protocol';
import { childCentre } from 'arm/grid/child';
import { centre } from 'arm/grid/hex';
import { PALLET, type Vector } from 'arm/grid/layout';
import { DECK } from 'arm/station/constants';
import { extent } from 'arm/station/world';

import { BASE } from './constants';
import type { Room } from './types';

const pallet = (id: string, x: number, z: number): Box => {
  return {
    id,
    min: { x: x - PALLET.size[0] / 2, y: 0, z: z - PALLET.size[2] / 2 },
    max: { x: x + PALLET.size[0] / 2, y: DECK, z: z + PALLET.size[2] / 2 },
  };
};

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
  const cells = stations.flatMap(({ arm, hex, layout, cases, outbound }) => {
    const { x, z } = centre(hex);
    const stood: [string, Vector][] = [
      ...layout.pallets.map(({ at, id }): [string, Vector] => {
        return [id, at];
      }),
      ...(layout.buffer
        ? [[`${arm}/buffer`, layout.buffer] as [string, Vector]]
        : []),
      ...outbound.map((at, i): [string, Vector] => {
        return [`${arm}/outbound/${i}`, at];
      }),
    ];

    return [
      {
        id: arm,
        min: { x: x - BASE, y: 0, z: z - BASE },
        max: { x: x + BASE, y: 1, z: z + BASE },
      },
      ...stood.map(([id, [px, , pz]]) => {
        return pallet(id, x + px, z + pz);
      }),
      ...cases.map((one) => {
        return shift({ id: one.id, ...extent(one) }, x, z);
      }),
    ];
  });
  const board = targets.flatMap((target) => {
    const { x, z } = childCentre(target.at);

    return [
      pallet(target.id, x, z),
      ...target.cases.map((one) => {
        return shift({ id: one.id, ...extent(one) }, x, z);
      }),
    ];
  });

  return [
    ...cells,
    ...board,
    ...obstacles.filter(({ id }) => {
      return id !== except;
    }),
  ];
};

export { solids };
