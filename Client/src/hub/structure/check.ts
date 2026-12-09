import type * as room from 'arm/hub/room';
import type { Cell, Hub, Line } from 'arm/hub/state';

import { blocking } from './blocking';
import { carrying } from './carrying';
import { clashes } from './clashes';
import type { Next } from './next';
import { proposed } from './proposed';
import { rules } from './rules';

// `before` is the floor as it stood before the change began, since a move or a swap takes its stations off the floor first.
const check = (
  hub: Hub,
  cells: Cell[],
  lines: Line[],
  after: Next,
  before: room.Floor
) => {
  const given = rules(hub, cells, lines) ?? carrying(hub, lines);

  if (given) {
    return given;
  }

  // Laid out only once the rules pass, since a floor they refuse may not lay out at all.
  const laid = proposed(after);

  return (
    clashes(hub, laid) ??
    blocking(before, { laid, targets: hub.board.targets() })
  );
};

export { check };
