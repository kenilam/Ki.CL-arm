import type { Hub } from 'arm/hub/state';

const create = (hub: Hub) => {
  return {
    laid: () => {
      return hub.laid;
    },
  };
};

export { create };
