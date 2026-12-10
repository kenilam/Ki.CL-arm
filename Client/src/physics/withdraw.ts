import type { World } from './types';

/** Leaves the arm out of every contact in `world`, so the cases tried there meet only what stands round them. */
const withdraw = ({ world }: { world: World }) => {
  const { model, pad } = world;
  const root = model.body_rootid[pad];

  Array.from({ length: model.ngeom }, (_unused, geom) => {
    if (model.body_rootid[model.geom_bodyid[geom]] !== root) {
      return;
    }

    model.geom_contype[geom] = 0;
    model.geom_conaffinity[geom] = 0;
  });
};

export { withdraw };
