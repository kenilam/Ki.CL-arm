import * as structures from 'arm/hub/structure';

import * as belt from 'arm/client/home/context/value/edits-context/apply/belt';
import { wanted } from 'arm/client/home/context/value/wanted';

import type { Answered, Applied } from './types';

const deleteBelt = ({
  change: { id },
  edit,
  floor: { lines: laid, stations, structure },
}: {
  change: { type: 'delete-belt'; id: string };
  edit: number;
  floor: Answered;
}): Applied => {
  const before = wanted(structure);

  if (
    !before.lines.some((one) => {
      return one.id === id;
    })
  ) {
    return { reason: 'gone' };
  }

  const after = belt.without({ ...before, id, stations });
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

export { deleteBelt };
