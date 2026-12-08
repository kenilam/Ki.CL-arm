import { type Hex, index } from 'arm/grid/hex';
import * as structures from 'arm/hub/structure';

import { wanted } from 'arm/client/home/context/value/wanted';

import type { Answered, Applied } from './types';

// The station goes alone: belts stand on their own (D107), and the hub takes its pallets.
const deleteStation = ({
  change: { hex },
  edit,
  floor: { lines: laid, structure },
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

  const after = {
    cells: before.cells.filter((one) => {
      return index(one.hex) !== key;
    }),
    lines: before.lines,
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
