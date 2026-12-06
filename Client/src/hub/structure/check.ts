import type { Cell, Hub, Line } from 'arm/hub/state';

import { carrying } from './carrying';
import { clashes } from './clashes';
import type { Next } from './next';
import { proposed } from './proposed';
import { rules } from './rules';

const check = (hub: Hub, cells: Cell[], lines: Line[], after: Next) => {
  return (
    rules(hub, cells, lines) ??
    carrying(hub, lines) ??
    clashes(hub, proposed(after))
  );
};

export { check };
