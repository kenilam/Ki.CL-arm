import { type Hex, index } from 'arm/grid/hex';
import * as structures from 'arm/hub/structure';

import { wanted } from 'arm/client/home/context/value/wanted';

import { laidOut } from './laid-out';
import type { Applied, Known } from './types';

// The station goes alone: belts stand on their own (D107), and the hub takes its pallets.
const deleteStation = ({
  change: { hex },
  edit,
  floor,
}: {
  change: { type: 'delete-station'; hex: Hex };
  edit: number;
  floor: Known;
}): Applied => {
  const key = index(hex);
  const { lines: laid, structure } = floor;
  const before = wanted(structure);

  if (
    !before.cells.some((one) => {
      return index(one.hex) === key;
    })
  ) {
    return { reason: 'gone' };
  }

  const after = {
    cells: before.cells.filter((one) => {
      return index(one.hex) !== key;
    }),
    lines: before.lines,
  };
  const reason =
    structures.rules({ ...structure, floor: laid }, after.cells, after.lines) ??
    laidOut({ ...after, floor });

  if (reason) {
    return { reason };
  }

  return { message: { type: 'structure', edit, ...after } };
};

export { deleteStation };
