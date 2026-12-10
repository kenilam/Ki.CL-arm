import type { Station } from 'arm/station/state';

/** Runs the arm's world on by `steps` steps, and the world of an arm being dialled, which answers on its first telemetry. */
const step = (station: Station, steps: number) => {
  return Promise.all([
    station.link.tick(steps),
    station.dialling?.link.tick(steps),
  ]).then(() => {});
};

export { step };
