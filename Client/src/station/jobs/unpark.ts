import { say, type Station } from 'arm/station/state';

const unpark = (station: Station, target: string) => {
  station.parked.delete(target);
  say(station, { type: 'unpark', target });
};

export { unpark };
