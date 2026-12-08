import type { Instruction } from 'arm/protocol';
import { GRIPPING } from 'arm/station/constants';
import type { Station } from 'arm/station/state';

import { cancel } from './cancel';
import { current } from './current';
import { quit } from './quit';

/**
 * The job's case was taken off the queue (D130). An arm taking or letting go
 * of a case, or about to, finishes that first, since it takes no new plan
 * till then: the job ends once it reports the grip done. Otherwise it ends
 * where the arm is.
 */
const abandon = (station: Station) => {
  const { job, telemetry } = station;
  const step = current(station);

  if (!job || !telemetry) {
    return cancel(station);
  }

  const doing = step === undefined ? undefined : job.steps[step];
  const grips = (one?: Instruction) => {
    return one?.do === 'pick' || one?.do === 'place';
  };
  const landing =
    doing?.do === 'move' &&
    grips(job.steps[step! + 1]) &&
    Math.hypot(
      telemetry.pad.at.x - doing.to.at.x,
      telemetry.pad.at.y - doing.to.at.y,
      telemetry.pad.at.z - doing.to.at.z
    ) < GRIPPING;

  if (grips(doing) || landing) {
    job.dropped = true;

    return;
  }

  return quit(station);
};

export { abandon };
