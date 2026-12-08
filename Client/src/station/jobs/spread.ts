import { slot } from 'arm/grid/layout';
import { note, say, spare, type Station } from 'arm/station/state';

/**
 * Sets a pallet of this cell's own on the next free slot, for the cases
 * that arrive here. Says whether there was one: the arm fills its slots
 * one pallet at a time, and stops when the last is full.
 */
const spread = (station: Station) => {
  const side = spare(station);

  if (side === undefined) {
    return false;
  }

  const at = slot(side);

  station.layout.pallets.push({
    id: `${station.id}-out-${station.outbound.length + 1}`,
    side,
    at,
  });
  station.outbound.push(at);
  say(station, { type: 'pallet', at });
  note(station, 'new_pallet', 'info', { receival: station.outbound.length });

  return true;
};

export { spread };
