import type { Station } from 'arm/station/state';

/** The instruction the arm is on, from its telemetry: none until it reports on the plan it was last sent. */
const current = ({ job, telemetry }: Station) => {
  return job && telemetry?.revision === job.revision
    ? telemetry.step
    : undefined;
};

export { current };
