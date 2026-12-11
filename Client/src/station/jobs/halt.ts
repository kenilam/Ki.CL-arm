import { note, say, type Station } from 'arm/station/state';

/** Stops the arm with the alarm on, till a change lets it answer its P0 (D176). */
const halt = (station: Station) => {
  if (station.halted) {
    return;
  }

  station.halted = 'stuck';
  say(station, { type: 'alarm' });
  note(station, 'stuck', 'error');
};

export { halt };
