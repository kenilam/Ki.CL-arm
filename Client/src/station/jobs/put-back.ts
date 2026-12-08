import { inside } from 'arm/model/kinematics';
import * as planner from 'arm/station/planner';
import { BUFFER, HERE } from 'arm/station/spec';
import { type Station, world } from 'arm/station/state';

import { dispatch } from './dispatch';

/** The case on the pad goes back where it was picked up, as the job now; with no way there, the job under way carries on. */
const putBack = (station: Station) => {
  const { holding, job, telemetry } = station;

  if (!holding || !job || !telemetry) {
    return;
  }

  const move = planner.putBack(
    station.layout,
    world(station),
    holding,
    inside(telemetry.pad.at),
    telemetry.pad.facing,
    station.touching,
    station.aside.has(holding.id) ? BUFFER : HERE
  );

  if (move) {
    dispatch(
      station,
      { target: holding.id, belt: null, to: null, of: job.of },
      [move]
    );
  }
};

export { putBack };
