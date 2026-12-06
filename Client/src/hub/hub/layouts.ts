import type { Hub } from 'arm/hub/state';

const create = (hub: Hub) => {
  return {
    layouts: () => {
      return {
        stations: [...hub.stations.values()].map(({ hex, id, layout }) => {
          return { arm: id, hex, layout };
        }),
        lines: hub.floor,
        bounds: hub.bounds,
      };
    },
  };
};

export { create };
