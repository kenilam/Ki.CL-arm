import type { Hub } from 'arm/hub/state';

/** The obstacles on the floor as the hub last applied them. */
const create = (hub: Hub) => {
  return {
    obstacles: () => {
      return hub.blocks;
    },
  };
};

export { create };
