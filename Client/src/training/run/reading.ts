import { read } from 'arm/controller/world';
import type { World } from 'arm/physics';

import { held } from './body';

/** The arm's world as its controller reads it, the goal the case `body` holds and the vacuum on while that case is gripped (D344). */
const reading = (world: World, body: string) => {
  const { id, weld } = held(world, body);

  return read({ world, vacuum: world.data.eq_active[weld], goal: id });
};

export { reading };
