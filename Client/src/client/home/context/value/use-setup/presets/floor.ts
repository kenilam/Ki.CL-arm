import type { Cell, Floor, Line, Target } from 'arm/hub';
import type { Obstacle } from 'arm/protocol';

import * as pile from 'arm/client/home/context/value/pile';

/** The floor `preset` builds, its pallets the draft's `targets` where it kept them. With `pick`, which takes cases from every case on the floor, each pallet's queue is the cases on it that `pick` took, in its order, in place of any it had (D246). */
const floor = ({
  preset: { stations, belts, pallets, obstacles },
  targets,
  pick,
}: {
  preset: {
    stations: Cell[];
    belts: Line[];
    pallets: Parameters<typeof pile.pallet>[0][];
    obstacles: Obstacle[];
  };
  targets?: Target[];
  pick?: (ids: string[]) => string[];
}): Floor => {
  const placed = targets ?? pallets.map(pile.pallet);
  const picked = pick?.(
    placed.flatMap(({ cases }) => {
      return cases.map(({ id }) => {
        return id;
      });
    })
  );

  return {
    cells: stations,
    lines: belts,
    pallets: picked
      ? placed.map((target) => {
          return {
            ...target,
            queue: picked.filter((id) => {
              return target.cases.some((one) => {
                return one.id === id;
              });
            }),
          };
        })
      : placed,
    obstacles,
  };
};

export { floor };
