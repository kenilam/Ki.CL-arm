import { inside } from 'arm/model/kinematics';
import * as planner from 'arm/station/planner';
import { send, type Station, world } from 'arm/station/state';

import { resume } from './resume';

/** Sends an arm with nothing left to do back to rest by a planned way, up clear of the piles and round what it knows of (D131, D176); with no way there, it stays where it is. */
const rest = (station: Station) => {
  const pad = station.telemetry?.pad;

  if (!pad) {
    return;
  }

  const way = planner.home(
    station.layout,
    world(station),
    inside(pad.at),
    pad.facing,
    station.touching,
    station.holding
  );

  send(station, way ? planner.instructions([way]).steps : []);
  resume(station);
};

export { rest };
