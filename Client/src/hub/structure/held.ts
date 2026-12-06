import { index } from 'arm/grid/hex';
import type { Cell, Structure } from 'arm/hub/state';

const held = ({ cells: running, leaving }: Structure, cells: Cell[]) => {
  for (const { arm, hex } of cells) {
    const key = index(hex);
    const there = running.find((one) => {
      return index(one.hex) === key;
    });
    const elsewhere = running.find((one) => {
      return one.arm === arm;
    });

    if (there && leaving.cells.has(key)) {
      return `arm ${there.arm} on ${key} is still finishing its work`;
    }

    if (there && there.arm !== arm) {
      return `${key} already runs arm ${there.arm}`;
    }

    if (elsewhere && index(elsewhere.hex) !== key) {
      return `arm ${arm} already runs on ${index(elsewhere.hex)}`;
    }
  }

  return null;
};

export { held };
