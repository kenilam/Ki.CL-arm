import { Refused } from 'arm/grid/refused';
import type { Cell, Hub, Line, Structure } from 'arm/hub/state';

import { crowded } from './crowded';
import { ends } from './ends';
import { held } from './held';
import { next } from './next';
import { proposed } from './proposed';

const rules = (
  current: Structure & Pick<Hub, 'floor'>,
  cells: Cell[],
  lines: Line[]
) => {
  const given = crowded(cells, lines) ?? held(current, cells);

  if (given) {
    return given;
  }

  try {
    return ends(current, proposed(next(current, cells, lines)));
  } catch (error) {
    if (error instanceof Refused) {
      return error.reason;
    }

    throw error;
  }
};

export { rules };
