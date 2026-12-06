import { SIDES } from 'arm/grid/hex';
import * as layout from 'arm/grid/layout';

import { occupied } from './occupied';
import type { Station } from './station';

const fit = (station: Station, next: layout.Layout): layout.Layout => {
  const { buffer } = station.layout;
  const stays = SIDES.some((side) => {
    return (
      layout.on(buffer, side) &&
      !next.belts.some((belt) => {
        return layout.under(belt, side);
      })
    );
  });
  const moved = layout.buffer({
    belts: next.belts,
    shared: next.shared,
    taken: occupied(station),
  });
  const kept = stays ? buffer : moved;

  return {
    ...next,
    pallets: station.layout.pallets,
    buffer: next.buffer ? kept : null,
  };
};

export { fit };
