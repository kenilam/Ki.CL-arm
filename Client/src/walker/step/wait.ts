import type { Tick } from 'arm/walker/types';

import { plan } from './plan';

const wait = (tick: Tick) => {
  const { walker, dt } = tick;

  walker.left -= dt;

  if (walker.left > 0) {
    return;
  }

  plan(tick);
};

export { wait };
