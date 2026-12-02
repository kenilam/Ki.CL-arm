import type { Hub } from 'arm/hub/state';

/** The station that runs `arm`, if one does. */
const find = (hub: Hub, arm: string) => {
  return [...hub.stations.values()].find(({ id }) => {
    return id === arm;
  });
};

export { find };
