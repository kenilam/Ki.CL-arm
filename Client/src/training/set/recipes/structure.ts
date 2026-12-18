import * as edits from 'arm/edits';

import { known } from './known';
import type { Recipe } from './types';

const structure = ({
  made,
  change,
}: {
  made: Recipe;
  change: Extract<edits.Change, { type: 'add-station' | 'add-belt' }>;
}): Recipe | null => {
  const applied = edits.apply({ change, edit: 0, floor: known(made) });

  if ('reason' in applied || applied.message.type !== 'structure') {
    return null;
  }

  return {
    ...made,
    stations: applied.message.cells,
    belts: applied.message.lines,
  };
};

export { structure };
