import * as grids from 'arm/walker/grid';
import type { State, Tick } from 'arm/walker/types';

import { hold } from './hold';
import { plan } from './plan';
import { wait } from './wait';
import { walk } from './walk';

const STATES: Record<State, (tick: Tick) => void> = {
  walking: walk,
  holding: hold,
  waiting: wait,
  walled: wait,
};

const step = (tick: Tick) => {
  const { walker, grid, dt } = tick;

  if (!dt) {
    return;
  }

  const cell = grids.cell({ grid, at: walker.at });
  const closed = cell >= 0 && !!grid.closed[cell];

  if (closed && !walker.leaving && walker.state !== 'walled') {
    plan(tick);
  }

  STATES[walker.state](tick);
};

export { step };
