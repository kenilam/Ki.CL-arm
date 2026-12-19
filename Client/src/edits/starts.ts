import { index, neighbour, SIDES } from 'arm/grid/hex';

import type { Answered } from './types';

// Where a belt can start (D117): an arm's own cell or one beside it.
const starts = ({
  stations,
  structure,
}: Pick<Answered, 'stations' | 'structure'>) => {
  return stations
    .filter(({ hex }) => {
      return !structure.leaving.cells.has(index(hex));
    })
    .flatMap(({ hex }) => {
      return [
        hex,
        ...SIDES.map((side) => {
          return neighbour(hex, side);
        }),
      ];
    })
    .filter((hex, at, all) => {
      return (
        all.findIndex((one) => {
          return index(one) === index(hex);
        }) === at
      );
    });
};

export { starts };
