import { index } from 'arm/grid/hex';
import type { Cell, Hub, Line } from 'arm/hub/state';

const next = (hub: Hub, cells: Cell[], lines: Line[]) => {
  const wanted = new Set(
    cells.map(({ hex }) => {
      return index(hex);
    })
  );
  const kept = new Set(
    lines.map(({ id }) => {
      return id;
    })
  );
  const going = {
    cells: hub.cells.filter(({ hex }) => {
      return !wanted.has(index(hex));
    }),
    lines: hub.lines.filter(({ id }) => {
      return !kept.has(id);
    }),
  };

  return {
    cells: [...cells, ...going.cells],
    lines: [...lines, ...going.lines],
    leaving: {
      cells: new Set(
        going.cells.map(({ hex }) => {
          return index(hex);
        })
      ),
      lines: new Set(
        going.lines.map(({ id }) => {
          return id;
        })
      ),
    },
  };
};

type Next = ReturnType<typeof next>;

export { next };
export type { Next };
