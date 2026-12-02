import type { Box } from 'arm/protocol';
import * as obstacles from 'arm/hub/obstacles';
import type { Hub } from 'arm/hub/state';

/** The obstacles on the floor as they stand now; `moved` when the operator moved one. */
const create = (hub: Hub) => {
  return {
    block: (boxes: Box[], moved: boolean) => {
      return obstacles.block(hub, boxes, moved);
    },
  };
};

export { create };
