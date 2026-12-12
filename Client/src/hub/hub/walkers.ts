import type { Hub } from 'arm/hub/state';

/** The people walking the floor, each where it is now, what walking them took on the last tick, and the obstacle the visitor drags, which stands while it's dragged if it walks (D188). */
const create = (hub: Hub) => {
  return {
    walkers: () => {
      return [...hub.walkers.values()];
    },
    stepped: () => {
      return hub.stepped;
    },
    drag: (id: string | null) => {
      hub.dragging = id;
    },
  };
};

export { create };
