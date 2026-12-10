import type { Hex } from 'arm/grid/hex';
import * as hex from 'arm/grid/hex';
import type { Case } from 'arm/station/spec';
import { say, type Station } from 'arm/station/state';

import { part } from './part';

/** A case at rest in another cell goes to the hub, in the floor's frame, to be handed to that cell's arm with where it's bound (D178). */
const hand = (station: Station, own: Case, to: Hex | null) => {
  const { x, z } = hex.centre(station.hex);

  part(station, own.id);
  say(station, {
    type: 'hand',
    own: { ...own, at: { ...own.at, x: own.at.x + x, z: own.at.z + z } },
    to,
  });
};

export { hand };
