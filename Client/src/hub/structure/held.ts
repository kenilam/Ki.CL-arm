import type { Reason } from 'arm/grid/refused';
import { index } from 'arm/grid/hex';
import type { Cell, Structure } from 'arm/hub/state';

const held = (
  { cells: running, leaving }: Structure,
  cells: Cell[]
): Reason | null => {
  for (const { arm, hex } of cells) {
    const key = index(hex);
    const there = running.find((one) => {
      return index(one.hex) === key;
    });
    const elsewhere = running.find((one) => {
      return one.arm === arm;
    });

    if (there && leaving.cells.has(key)) {
      return 'finishing';
    }

    if (there && there.arm !== arm) {
      return 'cell_taken';
    }

    if (elsewhere && index(elsewhere.hex) !== key) {
      return 'arm_elsewhere';
    }
  }

  return null;
};

export { held };
