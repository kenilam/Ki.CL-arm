import { type Hex, index } from 'arm/grid/hex';
import type { Cell, Hub, Line, Structure } from 'arm/hub/state';

// The floor with the unit moved by `hexes`, and the floor without it to check against.
const moved = (
  floor: Structure & Pick<Hub, 'floor'>,
  found: { cells: Cell[]; lines: Line[]; hexes: Map<string, Hex> }
) => {
  const to = (hex: Hex) => {
    return found.hexes.get(index(hex))!;
  };

  return {
    after: {
      cells: floor.cells
        .filter(({ hex }) => {
          return !floor.leaving.cells.has(index(hex));
        })
        .map((cell) => {
          return found.cells.includes(cell)
            ? { ...cell, hex: to(cell.hex) }
            : cell;
        }),
      lines: floor.lines
        .filter(({ id }) => {
          return !floor.leaving.lines.has(id);
        })
        .map((line) => {
          return found.lines.includes(line)
            ? { ...line, cells: line.cells.map(to) }
            : line;
        }),
    },
    lifted: {
      ...floor,
      cells: floor.cells.filter((cell) => {
        return !found.cells.includes(cell);
      }),
      floor: floor.floor.filter(({ id }) => {
        return !found.lines.some((line) => {
          return line.id === id;
        });
      }),
    },
  };
};

export { moved };
