import { index } from 'arm/grid/hex';
import * as arms from 'arm/hub/arms';
import * as lines from 'arm/hub/lines';
import * as room from 'arm/hub/room';
import type { Hub } from 'arm/hub/state';
import * as stations from 'arm/hub/stations';
import * as walkers from 'arm/hub/walkers';

const relay = (hub: Hub) => {
  lines.lay(hub);
  hub.cells.forEach((cell) => {
    const found = hub.stations.get(index(cell.hex));

    if (found) {
      found.relayout(stations.layoutOf(hub, cell.hex));

      return;
    }

    stations.add(hub, cell);
    arms.load(hub, cell.hex);
  });
  hub.bounds = room.bounds({
    lines: hub.floor,
    obstacles: [...hub.blocks, ...walkers.bodies(hub)],
    stations: hub.cells,
  });
  hub.laid += 1;
};

export { relay };
