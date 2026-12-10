import type { World } from './types';

/** Lets case `id` go from the pad, its weight its own again. */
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
};

export { release };
