import type { Hub } from 'arm/hub/state';

const close = (hub: Hub) => {
  return hub.stations.forEach((one) => {
    return one.close();
  });
};

export { close };
