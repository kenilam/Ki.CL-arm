import * as structures from 'arm/hub/structure';

import * as belt from 'arm/client/home/context/value/edits-context/apply/belt';
import { wanted } from 'arm/client/home/context/value/wanted';

import { laidOut } from './laid-out';
import type { Applied, Known } from './types';

const deleteBelt = ({
  change: { id },
  edit,
  floor,
}: {
  change: { type: 'delete-belt'; id: string };
  edit: number;
  floor: Known;
}): Applied => {
  const { lines: laid, structure } = floor;
  const before = wanted(structure);

  if (
    !before.lines.some((one) => {
      return one.id === id;
    })
  ) {
    return { reason: 'gone' };
  }

  const after = belt.without({ ...before, id, stations: floor.stations });
  const reason =
    structures.rules({ ...structure, floor: laid }, after.cells, after.lines) ??
    laidOut({ ...after, floor });

  if (reason) {
    return { reason };
  }

  return { message: { type: 'structure', edit, ...after } };
};

export { deleteBelt };
