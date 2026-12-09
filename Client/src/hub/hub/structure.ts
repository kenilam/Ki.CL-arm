import type { Cell, Hub, Line } from 'arm/hub/state';
import * as obstacles from 'arm/hub/obstacles';
import * as structure from 'arm/hub/structure';

const create = (hub: Hub) => {
  return {
    structure: (cells: Cell[], lines: Line[]) => {
      return structure.change(hub, cells, lines, obstacles.room(hub));
    },
    redraw: (id: string, line: Line, cell: Cell) => {
      return structure.redraw(hub, id, line, cell);
    },
    relocate: (change: Parameters<typeof structure.relocate>[1]) => {
      return structure.relocate(hub, change);
    },
  };
};

export { create };
