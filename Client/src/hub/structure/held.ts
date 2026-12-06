import { index } from 'arm/grid/hex';
import type { Cell, Hub } from 'arm/hub/state';
import * as stations from 'arm/hub/stations';

const held = (hub: Hub, cells: Cell[]) => {
  for (const { arm, hex } of cells) {
    const key = index(hex);
    const there = hub.stations.get(key);
    const elsewhere = stations.find(hub, arm);

    if (there && hub.leaving.cells.has(key)) {
      return `arm ${there.id} on ${key} is still finishing its work`;
    }

    if (there && there.id !== arm) {
      return `${key} already runs arm ${there.id}`;
    }

    if (elsewhere && index(elsewhere.hex) !== key) {
      return `arm ${arm} already runs on ${index(elsewhere.hex)}`;
    }
  }

  return null;
};

export { held };
