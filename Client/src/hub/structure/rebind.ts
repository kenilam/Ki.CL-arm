import { type Hex, index } from 'arm/grid/hex';
import { destination } from 'arm/grid/layout';
import type { Hub } from 'arm/hub/state';
import * as stations from 'arm/hub/stations';
import * as targets from 'arm/hub/targets';

/**
 * Binds a pallet again to where its arm sends cases: when no arm that works
 * its slot can send it where it was bound (D90), or when it was bound for
 * its arm's own cell before that arm had a belt to load (D124).
 */
const rebind = (hub: Hub) => {
  const sends = (hex: Hex) => {
    return destination({ ...stations.layoutOf(hub, hex), hex });
  };

  for (const target of hub.targets.values()) {
    const to = index(target.to);
    const working = targets.reach(target.at).filter((hex) => {
      return hub.stations.has(index(hex)) && !hub.leaving.cells.has(index(hex));
    });
    const reached = working.some((hex) => {
      return (
        (index(hex) === to && index(sends(hex)) === to) ||
        stations.layoutOf(hub, hex).belts.some(({ downstream }) => {
          return downstream.some((cell) => {
            return index(cell) === to;
          });
        })
      );
    });

    if (!working.length || reached) {
      continue;
    }

    const by =
      working.find((hex) => {
        return index(hex) === to;
      }) ?? working[0];

    targets.plan(hub, target.id, { to: sends(by) });
  }
};

export { rebind };
