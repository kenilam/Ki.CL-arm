import type { Obstacle } from 'arm/protocol';
import type { Hub } from 'arm/hub/state';
import * as walker from 'arm/walker';

const middle = ({ min, max }: Obstacle) => {
  return { x: (min.x + max.x) / 2, z: (min.z + max.z) / 2 };
};

/** The walkers as `placed` has them: a new one starts where it was put, one put somewhere else is set down there, and one taken off goes (D188). */
const update = (hub: Hub, placed: Obstacle[]) => {
  const put = placed.filter(({ shape }) => {
    return shape === 'walker';
  });
  const ids = new Set(
    put.map(({ id }) => {
      return id;
    })
  );

  hub.walkers.forEach((_, id) => {
    if (!ids.has(id)) {
      hub.walkers.delete(id);
      hub.walled.delete(id);
    }
  });
  put.forEach((box) => {
    const one = hub.walkers.get(box.id);
    const was = hub.placed.find(({ id }) => {
      return id === box.id;
    });

    if (!one) {
      hub.walkers.set(box.id, walker.create({ id: box.id, at: middle(box) }));

      return;
    }

    if (was && (was.min.x !== box.min.x || was.min.z !== box.min.z)) {
      walker.put({ walker: one, at: middle(box) });
    }
  });
};

export { update };
