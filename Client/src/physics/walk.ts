import type { Walking } from 'arm/protocol';

import { park } from './park';
import { person } from './person';
import type { World } from './types';

// MuJoCo is z up: the arm's x and z are its y and x.
/**
 * Stands `walkers` on the world's walker bodies, each on the one it was on
 * before or the next free, sized to them, where they are now, to be carried along their
 * velocity every step (`stride`); a body nobody is on goes back where it
 * waits. Each counts as an obstacle while someone is on it, so a sensor or
 * a touch names the walker. Says whether there were bodies enough (D188).
 */
const walk = ({ world, walkers }: { world: World; walkers: Walking[] }) => {
  const { data, obstacles, spares, walking } = world;
  const listed = new Set(
    walkers.map(({ id }) => {
      return id;
    })
  );

  walking.forEach(({ index }, id) => {
    if (listed.has(id)) {
      return;
    }

    const { geom, mocap } = world.walkers[index];

    walking.delete(id);
    obstacles.delete(geom);
    data.mocap_pos.set(park(spares.length + index), mocap * 3);
  });

  const taken = new Set(
    [...walking.values()].map(({ index }) => {
      return index;
    })
  );
  const free = world.walkers
    .map((_walker, index) => {
      return index;
    })
    .filter((index) => {
      return !taken.has(index);
    });

  if (
    walkers.filter(({ id }) => {
      return !walking.has(id);
    }).length > free.length
  ) {
    return false;
  }

  walkers.forEach(({ id, at, height, velocity }) => {
    const was = walking.get(id);
    const index = was?.index ?? free.shift()!;
    const { geom, mocap } = world.walkers[index];

    if (was?.height !== height) {
      person({ world, index, height });
    }

    walking.set(id, { index, height, velocity: [velocity.z, velocity.x, 0] });
    obstacles.set(geom, id);
    data.mocap_pos.set([at.z, at.x, height / 2], mocap * 3);
  });

  return true;
};

export { walk };
