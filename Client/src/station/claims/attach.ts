import type { Side } from 'arm/grid/hex';
import * as layout from 'arm/grid/layout';
import type { Target } from 'arm/hub/board';
import * as state from 'arm/station/state';

import { recent } from './recent';
import { requeue } from './requeue';

/** Takes a pallet onto its slot: its cases come into this arm's frame. */
const attach = (station: state.Station, target: Target, side: Side) => {
  const [x, y, z] = layout.slot(side);

  station.layout.pallets.push({ id: target.id, side, at: [x, y, z] });
  target.cases.forEach((one) => {
    station.cases[one.id] = {
      ...one,
      at: { x: one.at.x + x, y: one.at.y + y, z: one.at.z + z },
    };
  });

  const claim: state.Claim = { side, version: -1 };

  station.claims.set(target.id, claim);
  if (!recent(station, target.id)) {
    station.pickups.push({ id: target.id, at: station.clock });
  }
  state.note(station, `${target.id}`, 'info', `${target.queue.length} remains`);
  requeue(station, target, claim);
  state.show(station);
};

export { attach };
