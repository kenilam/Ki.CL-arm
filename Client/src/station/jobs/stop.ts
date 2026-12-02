import { note, say, type Station } from 'arm/station/state';

/** Stops the arm for good, alarm on: every slot has a full pallet, and there's nowhere to put the next case. */
const stop = (station: Station) => {
  if (station.halted) {
    return;
  }

  station.halted = true;
  say(station, { type: 'alarm' });
  note(station, 'stopped', 'error', 'no slot left');
};

export { stop };
