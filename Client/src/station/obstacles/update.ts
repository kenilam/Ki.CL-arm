import type { Box } from 'arm/protocol';
import type { Station } from 'arm/station/state';

import { strike } from './strike';

/**
 * The obstacles as they stand now; `moved` when the operator moved one.
 * One put into the arm as it is posed sets the alarm off, till it's
 * moved clear again.
 */
const update = (station: Station, catalogue: Box[], moved: boolean) => {
  station.catalogue = catalogue;
  station.sensed = new Set(
    [...station.sensed].filter((seen) => {
      return catalogue.some((box) => {
        return box.id === seen;
      });
    })
  );
  station.dirty = true;

  if (moved) {
    station.moved = station.clock;
    station.unsettled = true;
  }

  strike(station);
};

export { update };
