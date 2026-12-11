import { WAITS } from 'arm/walker/constants';
import * as random from 'arm/walker/random';
import type { Tick } from 'arm/walker/types';

import { plan } from './plan';

const arrive = (tick: Omit<Tick, 'dt'>) => {
  const { walker } = tick;

  walker.moving = false;
  walker.goal = null;
  walker.avoid = [];

  if (walker.leaving) {
    walker.leaving = false;
    plan(tick);

    return;
  }

  walker.state = 'waiting';
  walker.left = random.between({ walker, range: WAITS.goal });
};

export { arrive };
