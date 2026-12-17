import { GROUPS } from './constants';
import type { World } from './types';

/** Lets case `id` go from the pad, its weight and its ray group its own again. */
const release = ({
  world: { model, data, cases },
  id,
}: {
  world: World;
  id: string;
}) => {
  const held = [...cases.values()].find((one) => {
    return one.id === id;
  });

  if (!held) {
    return;
  }

  data.eq_active[held.weld] = 0;
  model.body_gravcomp[held.body] = 0;
  model.geom_group[model.body_geomadr[held.body]] = GROUPS.standing;
};

export { release };
