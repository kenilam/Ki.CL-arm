import * as layout from 'arm/grid/layout';
import type { Hex } from 'arm/grid/hex';
import type { Case } from 'arm/station/spec';
import { say, type Station } from 'arm/station/state';

import { part } from './part';

/** A case at rest flat on a belt past the arm is the hub's to carry, bound for `to` (D178). */
const ride = (
  station: Station,
  own: Case,
  belt: layout.Belt,
  to: Hex | null
) => {
  part(station, own.id);
  say(station, {
    type: 'placed',
    rider: {
      id: own.id,
      own,
      belt: belt.id,
      distance: layout.alongBelt(belt, own.at),
      lateral: layout.acrossBelt(belt, own.at),
      yaw: own.yaw,
      to,
    },
  });
};

export { ride };
