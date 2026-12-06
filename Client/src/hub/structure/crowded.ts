import type { Reason } from 'arm/grid/refused';
import { index } from 'arm/grid/hex';
import type { Cell, Line } from 'arm/hub/state';

const crowded = (cells: Cell[], lines: Line[]): Reason | null => {
  const hexes = cells.map(({ hex }) => {
    return index(hex);
  });
  const arms = cells.map(({ arm }) => {
    return arm;
  });
  const ids = lines.map(({ id }) => {
    return id;
  });
  const hex = hexes.find((key, order) => {
    return hexes.indexOf(key) !== order;
  });
  const arm = arms.find((key, order) => {
    return arms.indexOf(key) !== order;
  });
  const id = ids.find((key, order) => {
    return ids.indexOf(key) !== order;
  });

  if (hex) {
    return 'cell_shared';
  }

  if (arm) {
    return 'arm_twice';
  }

  return id ? 'belt_twice' : null;
};

export { crowded };
