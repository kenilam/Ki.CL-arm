import type { Box } from 'arm/protocol';
import * as obstacles from 'arm/station/obstacles';
import type { Station } from 'arm/station/state';

/** The obstacles as they stand now; `moved` when the operator moved one. */
const create = (station: Station) => {
  return {
    obstacles: (catalogue: Box[], moved: boolean) => {
      return obstacles.update(station, catalogue, moved);
    },
  };
};

export { create };
