import type { Hub } from 'arm/hub/state';

/** The obstacles on the floor as the hub last applied them, each walker where it was put. */
const create = (hub: Hub) => {
  return {
    obstacles: () => {
      return hub.placed;
    },
  };
};

export { create };
