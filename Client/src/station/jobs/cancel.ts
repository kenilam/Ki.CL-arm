import { send, type Station } from 'arm/station/state';

/** Takes the arm's plan away: it stops where it is. */
const cancel = (station: Station) => {
  send(station, []);
  station.job = null;
};

export { cancel };
