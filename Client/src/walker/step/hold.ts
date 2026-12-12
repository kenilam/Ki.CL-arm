import type { Tick } from 'arm/walker/types';

import { ahead } from './ahead';
import { plan } from './plan';

const hold = (tick: Tick) => {
  const { walker, dt } = tick;
  const way = ahead(tick);

  if (way.standing) {
    plan(tick);

    return;
  }

  if (!way.moving.length) {
    walker.state = 'walking';

    return;
  }

  walker.left -= dt;

  if (walker.left > 0) {
    return;
  }

  walker.avoid = [...walker.avoid, ...way.moving];
  plan(tick);
};

export { hold };
