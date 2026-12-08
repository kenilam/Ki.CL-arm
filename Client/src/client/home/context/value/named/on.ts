import { PALLET, type Vector } from 'arm/grid/layout';
import type { Case } from 'arm/station/spec';

// The cases standing on a pallet at `at` in the cell, moved to the pallet's centre, as a pallet on the board holds them.
const on = ({ at: [x, , z], cases }: { at: Vector; cases: Case[] }) => {
  const [width, , depth] = PALLET.size;

  return cases
    .filter(({ at }) => {
      return Math.abs(at.x - x) <= width / 2 && Math.abs(at.z - z) <= depth / 2;
    })
    .map((one) => {
      return { ...one, at: { ...one.at, x: one.at.x - x, z: one.at.z - z } };
    });
};

export { on };
