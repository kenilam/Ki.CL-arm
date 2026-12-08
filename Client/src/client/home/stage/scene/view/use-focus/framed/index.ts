import type { useHomeContext } from 'arm/client/home/context';

import { around } from './around';
import { belt } from './belt';
import { bound } from './bound';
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

const OBSTACLE_ZOOM = 0.3;

const frame = (floor: Floor, id: string) => {
  for (const one of FRAMES) {
    const box = one(floor, id);

    if (box) {
      return box;
    }
  }

  return null;
};

// What the view turns to and fits for what's selected (D118, D126, D127), and the spot to keep in front, if any.
const framed = ({ selected, ...floor }: Floor & { selected: string }) => {
  const { ids, looking } = around({ ...floor, selected });
  const turned = ids.flatMap((id) => {
    return frame(floor, id) ?? [];
  });

  const zoom = floor.obstacles.some(({ id }) => {
    return id === selected;
  })
    ? OBSTACLE_ZOOM
    : 1;

  return turned.length
    ? { ...bound({ id: selected, turned }), looking, zoom }
    : null;
};

export { framed };
