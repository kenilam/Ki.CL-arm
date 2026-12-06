import { type Hex, index } from 'arm/grid/hex';
import * as structures from 'arm/hub/structure';

import { wanted } from 'arm/client/home/context/value/wanted';

import type { Answered, Applied } from './types';

// The station goes with what stands in it: the belts that start in its cell, and the arm at each one's end (D86). The hub takes its pallets.
const deleteStation = ({
  change: { hex },
  edit,
  floor: { lines: laid, stations, structure },
}: {
  change: { type: 'delete-station'; hex: Hex };
  edit: number;
  floor: Answered;
}): Applied => {
  const key = index(hex);
  const { cells, lines } = wanted(structure);

  if (
    !cells.some((one) => {
      return index(one.hex) === key;
    })
  ) {
    return { reason: 'gone' };
  }

  const own = lines
    .filter(({ cells: along }) => {
      return index(along[0]) === key;
    })
    .map(({ id }) => {
      return id;
    });
  const going = [
    key,
    ...stations
      .filter(({ layout }) => {
        return layout.belts.some(({ end, id }) => {
          return end && own.includes(id);
        });
      })
      .map((one) => {
        return index(one.hex);
      }),
  ];
  const after = {
    cells: cells.filter((one) => {
      return !going.includes(index(one.hex));
    }),
    lines: lines.filter(({ id }) => {
      return !own.includes(id);
    }),
  };
  const reason = structures.rules(
    { ...structure, floor: laid },
    after.cells,
    after.lines
  );

  if (reason) {
    return { reason };
  }

  return { message: { type: 'structure', edit, ...after } };
};

export { deleteStation };
