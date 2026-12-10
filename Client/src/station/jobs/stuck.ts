import * as planner from 'arm/station/planner';
import { type Job, note, say, type Station } from 'arm/station/state';

import { dispatch } from './dispatch';
import { resume } from './resume';
import { think } from './think';

/** Stops the arm with the alarm on, till the cell changes and a plan from where it stands is found. */
const halt = (station: Station) => {
  if (station.halted) {
    return;
  }

  station.halted = true;
  say(station, { type: 'alarm' });
  note(station, 'stuck', 'error');
};

/** Lets the case on the pad go where it hangs once a trial from where the arm's world has the cases holds, as the arm's next step; otherwise stops the arm. */
function* letGo(station: Station, job: Job, step: number) {
  const carried = station.holding && station.said.get(station.holding.id);

  if (!carried) {
    return halt(station);
  }

  const landed = yield* planner.lands({
    trial: station.trial,
    carried: { ...carried, yaw: 0 },
    cases: Object.values(station.cases).map((own) => {
      const pose = station.said.get(own.id);

      return pose ? { ...pose, yaw: 0 } : own;
    }),
    onto: [
      ...(station.layout.buffer ? [station.layout.buffer] : []),
      ...station.outbound,
      ...station.layout.pallets.map(({ at }) => {
        return at;
      }),
    ],
  });

  if (station.job !== job) {
    return;
  }

  if (!landed) {
    return halt(station);
  }

  dispatch(station, job, job.moves, job.skip + step + 1);
  resume(station);
}

/**
 * The arm stood still short of where a move ends (D179). Going down to set
 * its case down, it lets go there if the case holds; any other stall stops
 * it. The controller grips a case it stalls on going down to pick it.
 */
const stuck = (station: Station) => {
  const { job, telemetry } = station;

  if (!job || !telemetry) {
    return halt(station);
  }

  // The stall was on a plan already replaced: the new one goes on from where the arm is.
  if (telemetry.revision !== job.revision) {
    return;
  }

  if (job.steps[telemetry.step + 1]?.do !== 'place') {
    return halt(station);
  }

  think(station, 'job', () => {
    return station.job === job ? letGo(station, job, telemetry.step) : null;
  });
};

export { stuck };
