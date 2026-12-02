import { instructions } from 'arm/station/planner';
import { type Job, type Order, send, type Station } from 'arm/station/state';
import type { Move } from 'arm/station/spec';

/** Sends `moves` to the arm as the job for `order`, from instruction `skip` on. */
const dispatch = (station: Station, order: Order, moves: Move[], skip = 0) => {
  const made = instructions(moves);
  const job: Job = {
    ...order,
    moves,
    steps: made.steps.slice(skip),
    acts: made.acts
      .filter(({ step }) => {
        return step >= skip;
      })
      .map((act) => {
        return { ...act, step: act.step - skip };
      }),
    owners: made.owners.slice(skip),
    skip,
    revision: 0,
    opened: new Set(),
  };

  job.revision = send(station, job.steps);
  station.job = job;
};

export { dispatch };
