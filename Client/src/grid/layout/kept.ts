import { SIDES, type Side } from 'arm/grid/hex';

import { buffer as first } from './buffer';
import { on } from './on';
import type { Layout, Vector } from './types';
import { under } from './under';

/** Where a station's buffer goes in its next layout: kept unless a belt now lies over it. */
const kept = ({
  buffer,
  next,
  taken,
}: {
  buffer: Vector | null;
  next: Layout;
  taken: Side[];
}) => {
  if (!next.buffer) {
    return null;
  }

  const stays = SIDES.some((side) => {
    return (
      on(buffer, side) &&
      !next.belts.some((belt) => {
        return under(belt, side);
      })
    );
  });

  return stays
    ? buffer
    : first({ belts: next.belts, shared: next.shared, taken });
};

export { kept };
