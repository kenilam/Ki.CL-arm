import * as jobs from 'arm/station/jobs';
import type { Station } from 'arm/station/state';

import { greet } from './greet';

/**
 * Greets the arm again over the link it has, for an arm that restarted while the hub ran on, and hands it
 * what the one before it had: where it stood, what it held, and the job from the step it was on.
 */
const wake = (station: Station) => {
  const stood = station.telemetry?.joints;
  const step = jobs.current(station) ?? 0;
  const { holding, job } = station;

  greet(station);
  station.homing = false;

  if (stood) {
    station.link.send({
      type: 'seed',
      arm: station.id,
      joints: stood,
      holding: holding?.id ?? null,
    });
  }

  if (job) {
    jobs.dispatch(station, job, job.moves, job.skip + step);
  }
};

export { wake };
