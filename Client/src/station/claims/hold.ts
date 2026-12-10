import type { Side } from 'arm/grid/hex';
import * as layout from 'arm/grid/layout';
import type { Target } from 'arm/hub/board';
import * as state from 'arm/station/state';

import { stack } from './stack';

/** Takes the pile of a pallet that has come onto one of this arm's slots, worked or not, and keeps it until the pallet leaves the slot (D178). */
const hold = (station: state.Station, target: Target, side: Side) => {
  const claim: state.Claim = {
    side,
    version: -1,
    working: false,
    to: target.to,
  };

  station.layout.pallets.push({ id: target.id, side, at: layout.slot(side) });
  stack(station, target.cases, side);
  station.claims.set(target.id, claim);
  state.show(station);

  return claim;
};

export { hold };
