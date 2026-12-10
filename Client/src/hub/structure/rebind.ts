import { index } from 'arm/grid/hex';
import { destination } from 'arm/grid/layout';
import type { Hub } from 'arm/hub/state';
import * as stations from 'arm/hub/stations';
import * as targets from 'arm/hub/targets';

/**
 * Binds a pallet again to where its arm sends cases: when its arm can't
 * send it where it was bound (D90), or when it was bound for its arm's own
 * cell before that arm had a belt to load (D124). Its arm is the one in the
 * cell it stands in (D171).
 */
const rebind = (hub: Hub) => {
  for (const target of hub.targets.values()) {
    const hex = target.at.parent;
    const to = index(target.to);

    if (!hub.stations.has(index(hex)) || hub.leaving.cells.has(index(hex))) {
      continue;
    }

    const layout = stations.layoutOf(hub, hex);
    const sends = destination({ ...layout, hex });
    const reached =
      (index(hex) === to && index(sends) === to) ||
      layout.belts.some(({ downstream }) => {
        return downstream.some((cell) => {
          return index(cell) === to;
        });
      });

    if (!reached) {
      targets.plan(hub, target.id, { to: sends });
    }
  }
};

export { rebind };
