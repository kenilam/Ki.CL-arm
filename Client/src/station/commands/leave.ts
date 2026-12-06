import { note, type Station } from 'arm/station/state';

const leave = (station: Station) => {
  if (station.leaving) {
    return;
  }

  station.leaving = true;
  note(station, 'leaving', 'info', 'finishing what it holds');
};

export { leave };
