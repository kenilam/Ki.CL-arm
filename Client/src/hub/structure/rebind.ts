import { index } from 'arm/grid/hex';
import type { Hub } from 'arm/hub/state';
import * as stations from 'arm/hub/stations';
import * as targets from 'arm/hub/targets';

const rebind = (hub: Hub) => {
  for (const target of hub.targets.values()) {
    const to = index(target.to);
    const working = targets.reach(target.at).filter((hex) => {
      return hub.stations.has(index(hex)) && !hub.leaving.cells.has(index(hex));
    });
    const reached = working.some((hex) => {
      return (
        index(hex) === to ||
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

    const [first] = working;
    const belt = stations.layoutOf(hub, first).belts.find(({ downstream }) => {
      return downstream.length;
    });

    targets.plan(hub, target.id, { to: belt?.downstream.at(-1) ?? first });
  }
};

export { rebind };
