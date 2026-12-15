import { note, type Order, say, type Station } from 'arm/station/state';
import { AGAIN } from 'arm/station/constants';
import { BUFFER, HERE, type Refusal } from 'arm/station/spec';

/** Refuses `order`: it waits, and what was in the way is lit. */
const refuse = (
  station: Station,
  { belt, of, target, to }: Order,
  { across, id, reason, to: bound }: Refusal
) => {
  station.parked.set(target, { across, belt, of, to });
  say(station, { type: 'refuse', target, across });

  // For want of room the line says where, and the arm fills its own pallets one at a time, so it's the newest that's full (D135).
  if (reason === 'room') {
    const place =
      bound === BUFFER ? 'buffer' : bound === HERE ? 'receival' : 'belt';

    return note(station, `no_room_${place}`, 'error', {
      case: id,
      receival: place === 'receival' ? station.outbound.length : undefined,
    });
  }

  if (!across.length) {
    station.again = station.clock + AGAIN;
  }

  note(station, across.length ? 'no_path_across' : 'no_path', 'error', {
    case: id,
    obstacles: across,
  });
};

export { refuse };
