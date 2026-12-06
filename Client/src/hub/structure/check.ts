import type { Cell, Hub, Line } from 'arm/hub/state';

import { carrying } from './carrying';
import { clashes } from './clashes';
import { crowded } from './crowded';
import { ends } from './ends';
import { held } from './held';
import { laid } from './laid';
import type { Next } from './next';

const check = (hub: Hub, cells: Cell[], lines: Line[], next: Next) => {
  const given =
    crowded(cells, lines) ?? held(hub, cells) ?? carrying(hub, lines);

  if (given) {
    return given;
  }

  try {
    const { layouts, proposed } = laid(hub, next);

    return ends(hub, proposed) ?? clashes(hub, layouts);
  } catch (error) {
    return (error as Error).message;
  }
};

export { check };
