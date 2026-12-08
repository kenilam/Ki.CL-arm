import { type Move, BUFFER } from 'arm/station/spec';
import { note, show, type Station, world } from 'arm/station/state';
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

  // A case moved out of the way has only its set-down noted, as set aside (D135).
  if (move.to !== BUFFER) {
    note(station, 'picked', 'confirm', { case: move.id });
  }

  show(station);
};

export { pickUp };
