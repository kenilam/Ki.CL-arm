import { SPEED, WAITS } from 'arm/walker/constants';
import * as random from 'arm/walker/random';
import type { Tick } from 'arm/walker/types';

import { advance } from './advance';
import { ahead } from './ahead';
import { arrive } from './arrive';
import { plan } from './plan';

const walk = (tick: Tick) => {
  const { walker, dt } = tick;

  if (!walker.path.length) {
    plan(tick);

    return;
  }

  const way = ahead(tick);

  if (way.standing) {
    plan(tick);

    return;
  }

  if (way.moving.length) {
    walker.state = 'holding';
    walker.moving = false;
    walker.left = random.between({ walker, range: WAITS.hold });

    return;
  }

  advance({ walker, distance: SPEED * dt });

  if (!walker.path.length) {
    arrive(tick);
  }
};

export { walk };
