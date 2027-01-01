import { inside, REST } from 'arm/model/kinematics';
import { plan } from 'arm/station/planner';
import { type Order, type Station, world } from 'arm/station/state';

import { reserved } from './reserved';
import { toBuffer } from './to-buffer';

/** The plan for `order` from where the arm is now, worked out a pause at a time (D177). The policy finds its own way to a goal, so its plans start as if the arm stood at rest (D369). */
const request = (station: Station, order: Order) => {
  const { pad } = station.telemetry!;
  const from = station.policy
    ? { at: REST, facing: 0, touching: false }
    : { ...pad, touching: station.touching };

  return plan(
    station.layout,
    world(station),
    { ...order, onto: station.outbound, aside: toBuffer(station, order) },
    inside(from.at),
    {
      facing: from.facing,
      holding: station.holding ?? undefined,
      reserved: reserved(station, order.target),
      touching: from.touching,
    }
  );
};

export { request };
