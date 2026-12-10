import { SIDES, type Side } from 'arm/grid/hex';
import type { Point } from 'arm/protocol';

import { on } from './on';
import { riding } from './riding';
import { slot } from './slot';
import type { Belt, Vector } from './types';

/** The slots something stands on: a pallet on the board, a pallet the arm has set out, or a case, set aside on the buffer or left on a slot. A case on a belt stands on none (D172). */
const held = ({
  belts,
  cases,
  outbound,
  pallets,
}: {
  belts: Belt[];
  cases: { at: Point; size: Vector }[];
  outbound: Vector[];
  pallets: Side[];
}) => {
  const resting = cases.filter((one) => {
    return !belts.some((belt) => {
      return riding({ belt, one });
    });
  });

  return SIDES.filter((side) => {
    const [x, , z] = slot(side);

    return (
      pallets.includes(side) ||
      outbound.some((at) => {
        return on(at, side);
      }) ||
      resting.some((one) => {
        return Math.abs(one.at.x - x) < 0.75 && Math.abs(one.at.z - z) < 0.75;
      })
    );
  });
};

export { held };
