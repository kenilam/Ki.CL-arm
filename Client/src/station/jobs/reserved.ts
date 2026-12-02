import type { Reserved } from 'arm/station/planner';
import type { Station } from 'arm/station/state';

/** The cases queued besides `except`, each with its belt. */
const reserved = (station: Station, except: string): Reserved => {
  return Object.fromEntries(
    station.queue
      .filter(({ target }) => {
        return target !== except;
      })
      .map(({ belt, target }) => {
        return [target, belt ?? station.outbound];
      })
  );
};

export { reserved };
