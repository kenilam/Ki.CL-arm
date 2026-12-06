import type { Cell, Hub, Line } from 'arm/hub/state';
import * as structure from 'arm/hub/structure';

const create = (hub: Hub) => {
  return {
    structure: (cells: Cell[], lines: Line[]) => {
      return structure.change(hub, cells, lines);
    },
  };
};

export { create };
