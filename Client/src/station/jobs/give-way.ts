import { answer, type Station } from 'arm/station/state';

/**
 * The arm stopped for `walkers` (D188). Whatever else its sensors saw goes
 * into the picture, as for any P0 (D176), but a walker doesn't: it will
 * have moved on. The badge names them, the log only for a walker it hasn't
 * named since that walker came within reach, and no plan goes till the arm
 * says its sensors have read clear of walkers.
 */
const giveWay = (station: Station, obstacles: string[], walkers: string[]) => {
  obstacles
    .filter((id) => {
      return !walkers.includes(id);
    })
    .forEach((id) => {
      station.sensed.add(id);
    });
  station.yielding = true;
  answer(station, {
    key: 'walker',
    values: { obstacles: walkers },
    repeat: walkers.every((id) => {
      return station.met.has(id);
    }),
  });
  walkers.forEach((id) => {
    station.met.add(id);
  });
};

export { giveWay };
