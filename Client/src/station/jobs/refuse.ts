import { label, note, type Order, say, type Station } from 'arm/station/state';
import type { Refusal } from 'arm/station/spec';

/** Refuses `order`: it waits, and what was in the way is lit. */
const refuse = (
  station: Station,
  { belt, of, target, to }: Order,
  { across, id, reason }: Refusal
) => {
  station.parked.set(target, { across, belt, of, to });
  say(station, { type: 'refuse', target, across });
  note(
    station,
    reason === 'room' ? `no room for ${label(id)}` : `no path for ${label(id)}`,
    'error',
    [
      across.length ? `${across.join(', ')} in the way` : '',
      id !== target ? `${label(target)} waits` : '',
    ]
      .filter(Boolean)
      .join('; ') || undefined
  );
};

export { refuse };
