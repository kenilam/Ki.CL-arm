import type { useHomeContext } from 'arm/client/home/context';

import { belt } from './belt';
import { pallet } from './pallet';
import { station } from './station';

type Floor = Pick<
  ReturnType<typeof useHomeContext>,
  'lines' | 'obstacles' | 'stations' | 'structure' | 'targets'
>;

const FRAMES = [
  ({ obstacles }: Floor, id: string) => {
    return (
      obstacles.find((one) => {
        return one.id === id;
      }) ?? null
    );
  },
  station,
  pallet,
  belt,
];

// The box that stands for `id` on the floor: an obstacle, an arm's whole hex, a pallet with its pile, or a belt.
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
