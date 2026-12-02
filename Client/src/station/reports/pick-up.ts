import type { Move } from 'arm/station/spec';
import { BUFFER } from 'arm/station/spec';
import { label, note, show, type Station, world } from 'arm/station/state';
import { remove } from 'arm/station/world';

/** The pad has `move`'s case: it leaves the cell for the pad. */
const pickUp = (station: Station, move: Move) => {
  const own = station.cases[move.id];

  if (!own) {
    return;
  }

  station.holding = own;
  station.cases = remove(world(station), move.id).cases;
  station.touching = true;
  note(
    station,
    `picked ${label(move.id)}`,
    move.to === BUFFER ? 'warning' : 'confirm'
  );
  show(station);
};

export { pickUp };
