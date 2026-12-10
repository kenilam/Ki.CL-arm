import type { Hex } from 'arm/grid/hex';
import * as hex from 'arm/grid/hex';
import type { Case } from 'arm/station/spec';
import type { Station } from 'arm/station/state';

import { keep } from './keep';

/** A loose case the hub hands this arm, in the floor's frame, bound for `to`: its world has it from now (D178). */
const take = (station: Station, own: Case, to: Hex | null) => {
  const { x, z } = hex.centre(station.hex);

  keep(
    station,
    { ...own, at: { ...own.at, x: own.at.x - x, z: own.at.z - z } },
    to
  );
};

export { take };
