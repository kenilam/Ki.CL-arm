import type { Hub } from 'arm/hub/state';

/** The people walking the floor, each where it is now, and the obstacle the visitor drags, which stands while it's dragged if it walks (D188). */
const create = (hub: Hub) => {
  return {
    walkers: () => {
      return [...hub.walkers.values()];
    },
    drag: (id: string | null) => {
      hub.dragging = id;
    },
  };
};

export { create };
