import { index } from 'arm/grid/hex';
import type { Cell, Line, Structure } from 'arm/hub/state';

const next = (current: Structure, cells: Cell[], lines: Line[]) => {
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
    cells: current.cells.filter(({ hex }) => {
      return !wanted.has(index(hex));
    }),
    lines: current.lines.filter(({ id }) => {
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
