import { type Hex, index } from 'arm/grid/hex';
import * as structures from 'arm/hub/structure';

import * as belt from 'arm/client/home/context/value/belt';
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
  const before = wanted(structure);

  if (
    !before.cells.some((one) => {
      return index(one.hex) === key;
    })
  ) {
    return { reason: 'gone' };
  }

  const rest = before.lines
    .filter(({ cells: along }) => {
      return index(along[0]) === key;
    })
    .reduce((kept, { id }) => {
      return belt.without({ ...kept, id, stations });
    }, before);
  const after = {
    cells: rest.cells.filter((one) => {
      return index(one.hex) !== key;
    }),
    lines: rest.lines,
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
