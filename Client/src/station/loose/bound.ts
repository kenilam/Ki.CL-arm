import * as layout from 'arm/grid/layout';
import { edges, onBuffer } from 'arm/station/placement';
import type { Case } from 'arm/station/spec';
import type { Station } from 'arm/station/state';

/** Where a case knocked loose is bound once on the buffer: where its pallet sent cases, or where it was bound already; a case from the cell's own pallets stays here (D178). */
const bound = (station: Station, own: Case) => {
  const claim = [...station.claims.values()].find(({ side }) => {
    return onBuffer(edges(layout.slot(side)), own);
  });

  return (
    station.aside.get(own.id) ??
    station.loose.get(own.id) ??
    claim?.to ??
    station.hex
  );
};

export { bound };
