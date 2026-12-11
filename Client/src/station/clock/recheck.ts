import * as jobs from 'arm/station/jobs';
import * as planner from 'arm/station/planner';
import * as state from 'arm/station/state';

/** Something changed: a plan being worked out starts over, an arm stopped at a P0 answers it again (D176), and the job under way is planned again if it no longer clears, or the arm is halted. */
const recheck = (station: state.Station) => {
  station.dirty = false;
  state.restart(station);

  const { job, telemetry } = station;

  if (station.halted === 'stuck') {
    jobs.recover(station);

    return;
  }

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
