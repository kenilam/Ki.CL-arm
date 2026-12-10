import type { Hex } from 'arm/grid/hex';
import * as loose from 'arm/station/loose';
import type { Case } from 'arm/station/spec';
import { show, type Station } from 'arm/station/state';

const create = (station: Station) => {
  return {
    take: (own: Case, to: Hex | null) => {
      loose.take(station, own, to);
      show(station);
    },
  };
};

export { create };
