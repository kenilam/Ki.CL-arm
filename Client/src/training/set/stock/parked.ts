import type { Box, Obstacle } from 'arm/protocol';
import { PARK } from 'arm/physics/constants';
import { park } from 'arm/physics/park';
import type { Built } from 'arm/training/scene';

import type { Stock } from './types';

const around = ({
  id,
  index,
  half,
}: {
  id: string;
  index: number;
  half: { across: number; up: number };
}): Box => {
  const [z, x, y] = park(index);

  return {
    id,
    min: { x: x - half.across, y: y - half.up, z: z - half.across },
    max: { x: x + half.across, y: y + half.up, z: z + half.across },
  };
};

const parked = ({
  cases,
  pallets,
  belts,
  boxes,
  cones,
  spares,
  walkers,
}: Stock): Built => {
  const sizes = cones.flatMap(({ radius, height, count }) => {
    return Array.from({ length: count }, () => {
      return { across: radius, up: height / 2 };
    });
  });
  const first = spares + walkers;
  const row = (kind: string, count: number, from: number) => {
    return Array.from({ length: count }, (_unused, index) => {
      return around({
        id: `${kind}-${index}`,
        index: from + index,
        half: { across: PARK.side / 2, up: PARK.side / 2 },
      });
    });
  };
  const obstacles: Obstacle[] = [
    ...row('box', boxes, first).map((box) => {
      return { ...box, shape: 'block' as const };
    }),
    ...sizes.map((half, index) => {
      return {
        ...around({ id: `cone-${index}`, index: first + boxes + index, half }),
        shape: 'cone' as const,
      };
    }),
  ];

  return {
    solids: {
      obstacles,
      pallets: row('pallet', pallets, first + obstacles.length),
      belts: row('belt', belts, first + obstacles.length + pallets),
      cases: [],
    },
    pool: cases,
    spares,
    walkers,
  };
};

export { parked };
