import * as jobs from 'arm/station/jobs';
import * as planner from 'arm/station/planner';
import * as state from 'arm/station/state';

/** Something changed: the job under way is planned again if it no longer clears, or the arm is halted. */
const recheck = (station: state.Station) => {
  station.dirty = false;

  const { job, telemetry } = station;

  if (
    job &&
    telemetry &&
    (station.halted ||
      !planner.clears(
        job.moves,
        jobs.at(station),
        telemetry.pad.at,
        station.holding ?? undefined,
        station.cases,
        state.known(station),
        station.scratch
      ))
  ) {
    jobs.replan(station);
  }
};

export { recheck };
