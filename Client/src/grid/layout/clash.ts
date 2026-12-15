import { SIDES, type Side } from 'arm/grid/hex';

import { on } from './on';
import type { Layout } from './types';
import { under } from './under';

/**
 * The held slots a station's next layout would cover: with a belt that isn't
 * over them now (D172), or with the buffer, which always sits where a floor
 * rebuilt from the draft puts it (D162, D168). A buffer that moves or goes
 * leaves its slot, so it clashes too while something is set aside on it.
 * So does a held slot the next layout shares with an arm beside it (D244).
 */
const clash = ({
  held,
  next,
  now,
}: {
  held: Side[];
  next: Layout;
  now: Pick<Layout, 'belts' | 'buffer' | 'shared'>;
}) => {
  const stays = SIDES.some((side) => {
    return on(now.buffer, side) && on(next.buffer, side);
  });
  const covered = (belts: Layout['belts'], side: Side) => {
    return belts.some((belt) => {
      return under(belt, side);
    });
  };

  return held.filter((side) => {
    return (
      (covered(next.belts, side) && !covered(now.belts, side)) ||
      (next.shared.includes(side) && !now.shared.includes(side)) ||
      (!stays && (on(next.buffer, side) || on(now.buffer, side)))
    );
  });
};

export { clash };
