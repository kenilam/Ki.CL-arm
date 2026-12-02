import type { Station } from 'arm/station/state';

/** The events since last asked. */
const drain = (station: Station) => {
  const out = station.events;

  station.events = [];

  return out;
};

export { drain };
