import type { Placement } from 'arm/protocol';
import * as reports from 'arm/station/reports';
import type { Station } from 'arm/station/state';

const create = (station: Station) => {
  return {
    rest: (moved: Placement[]) => {
      return reports.rested(station, moved);
    },
  };
};

export { create };
