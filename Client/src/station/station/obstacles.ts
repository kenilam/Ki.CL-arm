import type { Box } from 'arm/protocol';
import * as boxes from 'arm/station/obstacles';
import type { Station } from 'arm/station/state';

/** The obstacles as they stand now; `moved` when the operator moved one. */
const obstacles = (station: Station) => {
  return {
    obstacles: (catalogue: Box[], moved: boolean) => {
      return boxes.update(station, catalogue, moved);
    },
  };
};

export { obstacles };
