import { inside } from 'arm/model/kinematics';
import { plan } from 'arm/station/planner';
import { type Order, type Station, world } from 'arm/station/state';

import { reserved } from './reserved';
import { toBuffer } from './to-buffer';

/** The plan for `order` from where the arm is now, worked out a pause at a time (D177). */
const request = (station: Station, order: Order) => {
  const { pad } = station.telemetry!;

  return plan(
    station.layout,
    world(station),
    { ...order, onto: station.outbound, aside: toBuffer(station, order) },
    inside(pad.at),
    {
      facing: pad.facing,
      holding: station.holding ?? undefined,
      reserved: reserved(station, order.target),
      touching: station.touching,
    }
  );
};

export { request };
