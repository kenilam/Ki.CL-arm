import { type Hex, index } from 'arm/grid/hex';
import * as state from 'arm/station/state';

/** Moves the arm to the cell `hexes` gives it, its pallets renamed by `ids` and what was bound for a moved cell bound where it went (D121, D125). */
const relocate = (
  station: state.Station,
  { hexes, ids }: { hexes: Map<string, Hex>; ids: Map<string, string> }
) => {
  const renamed = (id: string) => {
    return ids.get(id) ?? id;
  };
  const moved = (hex: Hex) => {
    return hexes.get(index(hex)) ?? hex;
  };
  const rebound = (order: { of: string | null; to: Hex | null }) => {
    order.of = order.of === null ? null : renamed(order.of);
    order.to = order.to ? moved(order.to) : null;
  };

  station.claims = new Map(
    [...station.claims].map(([id, claim]) => {
      return [renamed(id), claim];
    })
  );
  station.stuck = new Set([...station.stuck].map(renamed));
  station.layout.pallets.forEach((pallet) => {
    pallet.id = renamed(pallet.id);
  });
  [...station.queue, ...station.parked.values()].forEach(rebound);
  station.aside = new Map(
    [...station.aside].map(([id, to]) => {
      return [id, moved(to)];
    })
  );

  if (station.job) {
    rebound(station.job);
  }

  station.hex = moved(station.hex);
  station.dirty = true;
  state.show(station);
};

export { relocate };
