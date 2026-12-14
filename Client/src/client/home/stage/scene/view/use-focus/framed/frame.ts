import type { useHomeContext } from 'arm/client/home/context';

import { belt, station } from 'arm/client/home/stage/scene/view/boxes';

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

    return box ? standing(box) : null;
  },
  station,
  pallet,
  belt,
];

// The box that stands for `id` on the floor: an obstacle where it stands now, an arm's whole hex, a pallet with its pile, or a belt.
const frame = (floor: Floor, id: string) => {
  for (const one of FRAMES) {
    const box = one(floor, id);

    if (box) {
      return box;
    }
  }

  return null;
};

const turnedOf = (floor: Floor, ids: string[]) => {
  return ids.flatMap((id) => {
    return frame(floor, id) ?? [];
  });
};

export { frame, turnedOf };
export type { Floor };
