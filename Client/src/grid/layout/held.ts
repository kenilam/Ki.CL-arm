import { SIDES, type Side } from 'arm/grid/hex';

import { on } from './on';
import { slot } from './slot';
import type { Vector } from './types';

/** The slots something stands on: a pallet on the board, a pallet the arm has set out, or a case, set aside on the buffer or left on a slot. */
const held = ({
  cases,
  outbound,
  pallets,
}: {
  cases: { at: { x: number; z: number } }[];
  outbound: Vector[];
  pallets: Side[];
}) => {
  return SIDES.filter((side) => {
    const [x, , z] = slot(side);

    return (
      pallets.includes(side) ||
      outbound.some((at) => {
        return on(at, side);
      }) ||
      cases.some((one) => {
        return Math.abs(one.at.x - x) < 0.75 && Math.abs(one.at.z - z) < 0.75;
      })
    );
  });
};

export { held };
