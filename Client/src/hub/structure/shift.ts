import type { Reason } from 'arm/grid/refused';
import { index } from 'arm/grid/hex';
import * as arms from 'arm/hub/arms';
import * as obstacles from 'arm/hub/obstacles';
import type { Hub } from 'arm/hub/state';

import { carried } from './carried';
import { change } from './change';
import type { Landed } from './landing';
import { occupied } from './occupied';

// The unit comes off the floor for the check and goes back as it was when refused.
const shift = (hub: Hub, found: Landed): Reason | null => {
  const { after, cells, hexes, laid, lines: belts } = found;
  const ours = cells.map(({ hex }) => {
    return {
      station: hub.stations.get(index(hex))!,
      from: index(hex),
      to: index(hexes.get(index(hex))!),
    };
  });
  const { ids, own, placed, places } = carried(hub, found);
  const was = { cells: hub.cells, floor: hub.floor };
  const before = obstacles.room(hub);

  hub.cells = hub.cells.filter((cell) => {
    return !cells.includes(cell);
  });
  hub.floor = hub.floor.filter(({ id }) => {
    return !belts.some((line) => {
      return line.id === id;
    });
  });
  ours.forEach(({ from }) => {
    hub.stations.delete(from);
  });
  own.forEach(({ id }) => {
    hub.targets.delete(id);
  });

  const taken = occupied(hub, { laid, places });

  if (!taken) {
    ours.forEach(({ station, to }) => {
      hub.stations.set(to, station);
    });
    placed.forEach((target) => {
      hub.targets.set(target.id, target);
    });
  }

  const reason = taken
    ? 'slot_taken'
    : change(hub, after.cells, after.lines, before);

  if (reason) {
    hub.cells = was.cells;
    hub.floor = was.floor;
    ours.forEach(({ to }) => {
      hub.stations.delete(to);
    });
    ours.forEach(({ from, station }) => {
      hub.stations.set(from, station);
    });
    placed.forEach(({ id }) => {
      hub.targets.delete(id);
    });
    own.forEach((target) => {
      hub.targets.set(target.id, target);
    });

    return reason;
  }

  ours.forEach(({ station }) => {
    station.relocate({ hexes, ids });
    arms.restage(hub, station.hex);
  });

  return null;
};

export { shift };
