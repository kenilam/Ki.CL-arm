import { radius } from 'arm/walker/radius';

import type { World } from './types';

// MuJoCo is z up, and a capsule stands along its own z.
/**
 * Sizes walker body `index` to a person `height` tall, as wide as the
 * walker's proportions make them (D188). MuJoCo keeps a geom's size, the
 * sphere and the box round it, and its body's box, each worked out when it
 * builds the world; each is written here, or the sensors and contacts
 * still meet the size it was built at. The capsule sits on its body's
 * origin, so the body stands at half the height.
 */
const person = ({
  world: { model, walkers },
  index,
  height,
}: {
  world: World;
  index: number;
  height: number;
}) => {
  const { geom, body } = walkers[index];
  const across = radius({ height });
  const half = [across, across, height / 2];

  model.geom_size.set([across, height / 2 - across, 0], geom * 3);
  model.geom_rbound[geom] = height / 2;
  model.geom_aabb.set([0, 0, 0, ...half], geom * 6);
  model.bvh_aabb.set([0, 0, 0, ...half], model.body_bvhadr[body] * 6);
};

export { person };
