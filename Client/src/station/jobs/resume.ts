import { type Station } from 'arm/station/state';

/** Lets the arm go on, unless the hub holds the whole floor. */
const resume = (station: Station) => {
  if (!station.paused) {
    station.link.send({ type: 'resume', arm: station.id });
  }
};

export { resume };
