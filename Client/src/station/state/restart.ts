import type { Station } from './station';

/** Starts the plan being worked out over from the station as it stands now, since something it was worked out from has changed (D177). */
const restart = (station: Station) => {
  const now = station.planning;

  if (!now) {
    return;
  }

  const steps = now.begin();

  station.planning = steps ? { ...now, steps } : null;
};

export { restart };
