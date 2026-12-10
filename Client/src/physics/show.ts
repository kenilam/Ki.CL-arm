import type { Placement } from 'arm/protocol';

import { park } from './park';
import type { World } from './types';

// MuJoCo is z up: the arm's x, y and z are its y, z and x, for a turn's axis as for a point.
/**
 * Shows `cases` on the world's spares, each on the one it was on before or
 * the next free, sized and placed as it stands; a spare no case is on goes
 * back where it waits. A case the world has as a body of its own isn't
 * shown twice, as when its arm has just taken it. Says whether there were
 * spares enough.
 */
const show = ({
  world,
  cases: given,
}: {
  world: World;
  cases: Placement[];
}) => {
  const { model, data, spares, shown } = world;
  const own = new Set(
    [...world.cases.values()].map(({ id }) => {
      return id;
    })
  );
  const cases = given.filter(({ id }) => {
    return !own.has(id);
  });
  const listed = new Set(
    cases.map(({ id }) => {
      return id;
    })
  );

  shown.forEach((index, id) => {
    if (listed.has(id)) {
      return;
    }

    shown.delete(id);
    data.mocap_pos.set(park(index), spares[index].mocap * 3);
  });

  const free = spares
    .map((_spare, index) => {
      return index;
    })
    .filter((index) => {
      return ![...shown.values()].includes(index);
    });

  if (
    cases.filter(({ id }) => {
      return !shown.has(id);
    }).length > free.length
  ) {
    return false;
  }

  cases.forEach(({ id, size: [x, y, z], at, quaternion }) => {
    const index = shown.get(id) ?? free.shift()!;
    const { geom, mocap } = spares[index];
    const half = [z / 2, x / 2, y / 2];

    shown.set(id, index);
    model.geom_size.set(half, geom * 3);
    model.geom_rbound[geom] = Math.hypot(...half);
    model.geom_aabb.set([0, 0, 0, ...half], geom * 6);
    data.mocap_pos.set([at.z, at.x, at.y], mocap * 3);
    data.mocap_quat.set(
      [quaternion.w, quaternion.z, quaternion.x, quaternion.y],
      mocap * 4
    );
  });

  return true;
};

export { show };
