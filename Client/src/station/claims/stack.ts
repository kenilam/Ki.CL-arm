import type { Side } from 'arm/grid/hex';
import * as layout from 'arm/grid/layout';
import type { Case } from 'arm/station/spec';
import type { Station } from 'arm/station/state';

/** Stands a pile on the pallet on slot `side`, its cases given from the pallet's centre, in this arm's frame. */
const stack = (station: Station, cases: Case[], side: Side) => {
  const [x, y, z] = layout.slot(side);

  cases.forEach((one) => {
    station.cases[one.id] = {
      ...one,
      at: { x: one.at.x + x, y: one.at.y + y, z: one.at.z + z },
    };
  });
};

export { stack };
