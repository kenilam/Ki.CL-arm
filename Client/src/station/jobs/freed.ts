import { say, spare, type Station } from 'arm/station/state';

/** A free slot has come clear of what stood on it (D243): an arm held for it goes on, its alarm off, and sets its pallet out. */
const freed = (station: Station) => {
  if (
    (station.halted !== 'blocked' && station.halted !== 'crowded') ||
    spare(station) === undefined
  ) {
    return;
  }

  if (station.halted === 'blocked') {
    say(station, { type: 'calm' });
  }

  station.halted = null;
};

export { freed };
