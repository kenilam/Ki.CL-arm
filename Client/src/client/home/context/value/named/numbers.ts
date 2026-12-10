import { index } from 'arm/grid/hex';

import type { useBoardContext } from 'arm/client/home/context/value/board-context';
import type { useLayoutContext } from 'arm/client/home/context/value/layout-context';
import type { useObstaclesContext } from 'arm/client/home/context/value/obstacles-context';

import { cards } from './cards';
import { reachable } from './reachable';

type Floor = Pick<
  ReturnType<typeof useLayoutContext>,
  'stations' | 'structure'
> &
  Pick<ReturnType<typeof useBoardContext>, 'targets'> &
  Pick<ReturnType<typeof useObstaclesContext>, 'obstacles'>;

// Each name is a place in a list, so a card and the log name a thing alike (D111, D135); it's null once the thing is gone.
const numbers = (floor: Floor) => {
  const shown = cards(floor);
  const belt = (id: string) => {
    return (
      floor.structure.lines.findIndex((one) => {
        return one.id === id;
      }) + 1
    );
  };

  return {
    // The arm at a belt's end has no card, so it goes by its belt.
    arm: (arm: string) => {
      const end = floor.stations
        .find((one) => {
          return one.arm === arm;
        })
        ?.layout.belts.find((one) => {
          return one.end;
        });
      const number =
        shown.findIndex((one) => {
          return one.arm === arm;
        }) + 1;
      const named =
        end && !number
          ? { key: 'belt_name' as const, number: belt(end.id), belt: end.id }
          : { key: 'station_name' as const, number };

      return named.number ? named : null;
    },
    // Numbered in its own station's card, the one cell whose arm works it (D171).
    pallet: ({ at, id }: Pick<Floor['targets'][number], 'at' | 'id'>) => {
      const station = shown.find((one) => {
        return index(one.hex) === index(at.parent);
      });

      return station
        ? reachable({ ...floor, hex: station.hex }).findIndex((one) => {
            return one.id === id;
          }) + 1
        : null;
    },
    obstacle: (id: string) => {
      return (
        floor.obstacles.findIndex((one) => {
          return one.id === id;
        }) + 1 || null
      );
    },
  };
};

export { numbers };
export type { Floor };
