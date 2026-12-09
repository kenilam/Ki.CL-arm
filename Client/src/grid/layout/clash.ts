import { SIDES, type Side } from 'arm/grid/hex';

import { on } from './on';
import type { Layout, Vector } from './types';
import { under } from './under';

/**
 * The held slots a station's next layout would cover: with a belt over them,
 * or with the buffer, which always sits where a floor rebuilt from the draft
 * puts it (D162, D168). A buffer that moves or goes leaves its slot, so it
 * clashes too while something is set aside on it.
 */
const clash = ({
  buffer,
  held,
  next,
}: {
  buffer: Vector | null;
  held: Side[];
  next: Layout;
}) => {
  const stays = SIDES.some((side) => {
    return on(buffer, side) && on(next.buffer, side);
  });

  return held.filter((side) => {
    return (
      next.belts.some((belt) => {
        return under(belt, side);
      }) ||
      (!stays && (on(next.buffer, side) || on(buffer, side)))
    );
  });
};

export { clash };
