import { index } from 'arm/grid/hex';
import type { Cell, Line } from 'arm/hub/state';

const crowded = (cells: Cell[], lines: Line[]) => {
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
    return `two stations on ${hex}`;
  }

  if (arm) {
    return `arm ${arm} on two cells`;
  }

  return id ? `two belts named ${id}` : null;
};

export { crowded };
