import type { Box } from 'arm/protocol';
import type { Station } from 'arm/station/state';

/** The obstacles as they stand now; `moved` when the operator moved one. */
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
};

export { update };
