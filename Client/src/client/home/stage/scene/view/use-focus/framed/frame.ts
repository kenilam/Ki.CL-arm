import type { useHomeContext } from 'arm/client/home/context';

import * as corners from 'arm/client/home/stage/scene/view/corners';

import { pallet } from './pallet';

type Floor = Pick<
  ReturnType<typeof useHomeContext>,
  'lines' | 'obstacles' | 'stations' | 'structure' | 'targets' | 'standing'
>;

const FRAMES = [
  ({ obstacles, standing }: Floor, id: string) => {
    const box = obstacles.find((one) => {
      return one.id === id;
    });

    return box ? corners.box(standing(box)) : null;
  },
  corners.station,
  pallet,
  corners.belt,
];

// The corners that stand for `id` on the floor: an obstacle where it stands now, an arm's whole hex, a pallet with its pile, or a belt.
const frame = (floor: Floor, id: string) => {
  for (const one of FRAMES) {
    const points = one(floor, id);

    if (points) {
      return points;
    }
  }

  return null;
};

const pointsOf = (floor: Floor, ids: string[]) => {
  return ids.flatMap((id) => {
    return frame(floor, id) ?? [];
  });
};

export { frame, pointsOf };
export type { Floor };
