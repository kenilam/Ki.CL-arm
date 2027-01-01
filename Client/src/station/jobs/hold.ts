import { note, say, type Station } from 'arm/station/state';

/** Holding a case with nowhere to take it: the arm stays held, its alarm on, and waits for the cell to change. */
const hold = (station: Station) => {
  if (station.halted) {
    return;
  }

  station.halted = 'stopped';
  say(station, { type: 'alarm' });
  note(station, 'stopped', 'error');
};

export { hold };
