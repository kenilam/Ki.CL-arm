import type { Box } from 'arm/protocol';
import { childCentre } from 'arm/grid/child';
import { centre } from 'arm/grid/hex';
import { PALLET, type Vector } from 'arm/grid/layout';
import { DECK } from 'arm/station/constants';

import type { Room } from './types';

const pallet = (id: string, x: number, z: number): Box => {
  return {
    id,
    min: { x: x - PALLET.size[0] / 2, y: 0, z: z - PALLET.size[2] / 2 },
    max: { x: x + PALLET.size[0] / 2, y: DECK, z: z + PALLET.size[2] / 2 },
  };
};

/** Every pallet on the floor, deck included, in its frame, each by an id of its own: each arm's own, its buffer and the ones it sets out, and those on the board. */
const pallets = ({
  stations,
  targets,
}: Pick<Room, 'stations' | 'targets'>): Box[] => {
  const cells = stations.flatMap(({ arm, hex, layout, outbound }) => {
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

    return stood.map(([id, [px, , pz]]) => {
      return pallet(id, x + px, z + pz);
    });
  });
  const board = targets.map((target) => {
    const { x, z } = childCentre(target.at);

    return pallet(target.id, x, z);
  });

  return [...cells, ...board];
};

export { pallets };
