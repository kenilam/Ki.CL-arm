import * as child from 'arm/grid/child';
import * as hex from 'arm/grid/hex';
import * as layout from 'arm/grid/layout';
import type { Target } from 'arm/hub/board';
import { ONSLOT } from 'arm/station/constants';
import type { Station } from 'arm/station/state';

/** The slot a target's pallet stands on, if it stands on one of this arm's. */
const slotOf = (station: Station, target: Target) => {
  const own = hex.centre(station.hex);
  const there = child.childCentre(target.at);
  const local = { x: there.x - own.x, z: there.z - own.z };

  return ([0, 1, 2, 3, 4, 5] as hex.Side[]).find((side) => {
    const [x, , z] = layout.slot(side);

    return Math.hypot(x - local.x, z - local.z) < ONSLOT;
  });
};

export { slotOf };
