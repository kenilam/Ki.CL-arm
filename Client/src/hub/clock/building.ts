import { index } from 'arm/grid/hex';
import * as cap from 'arm/hub/cap';
import type { Hub } from 'arm/hub/state';

/** The arms of every unit with a station still building its worlds after a takeover, which stands by till it's built (D208). */
const building = (hub: Hub) => {
  return new Set(
    cap
      .units(hub)
      .filter((unit) => {
        return unit.some(({ hex }) => {
          return hub.stations.get(index(hex))?.building;
        });
      })
      .flat()
      .map(({ arm }) => {
        return arm;
      })
  );
};

export { building };
