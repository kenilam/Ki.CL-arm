import { childIndex } from 'arm/grid/child';
import { type Hex, index, SIDES } from 'arm/grid/hex';
import * as layout from 'arm/grid/layout';
import type { Hub } from 'arm/hub/state';

import type { Landed } from './landing';

// The unit's pallets at their new cells and ids, and the slots each arm needs there (D121, D125).
const carried = (hub: Hub, { cells, hexes, laid }: Landed) => {
  const moved = (hex: Hex) => {
    return hexes.get(index(hex));
  };
  const own = [...hub.targets.values()].filter(({ at }) => {
    return cells.some(({ hex }) => {
      return index(hex) === index(at.parent);
    });
  });
  const placed = own.map((target) => {
    const at = { parent: moved(target.at.parent)!, slot: target.at.slot };

    return {
      ...target,
      id: childIndex(at),
      at,
      to: moved(target.to) ?? target.to,
    };
  });

  return {
    own,
    placed,
    ids: new Map(
      own.map(({ id }, order) => {
        return [id, placed[order].id];
      })
    ),
    places: cells.flatMap(({ hex }) => {
      const station = hub.stations.get(index(hex))!;
      const parent = moved(hex)!;
      const { outbound } = station.snapshot();
      const taken = SIDES.filter((side) => {
        return (
          own.some(({ at }) => {
            return index(at.parent) === index(hex) && at.slot === side;
          }) ||
          outbound.some((at) => {
            return layout.on(at, side);
          })
        );
      });
      const buffer = layout.kept({
        buffer: station.layout.buffer,
        next: laid.layouts.get(index(parent))!,
        taken,
      });

      return SIDES.filter((side) => {
        return taken.includes(side) || layout.on(buffer, side);
      }).map((slot) => {
        return { parent, slot };
      });
    }),
  };
};

export { carried };
