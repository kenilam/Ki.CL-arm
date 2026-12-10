import * as reports from 'arm/station/reports';
import * as state from 'arm/station/state';

import * as blocked from './blocked';
import * as bound from './bound';
import * as buffer from './buffer';
import * as clash from './clash';
import * as clear from './clear';
import * as close from './close';
import * as drain from './drain';
import * as emptied from './emptied';
import * as leave from './leave';
import * as load from './load';
import * as obstacles from './obstacles';
import * as order from './order';
import * as pause from './pause';
import * as ready from './ready';
import * as receive from './receive';
import * as relayout from './relayout';
import * as relink from './relink';
import * as relocate from './relocate';
import * as snapshot from './snapshot';
import * as solids from './solids';
import * as step from './step';
import * as switching from './switching';
import * as tick from './tick';
import * as wake from './wake';

/**
 * The software fitted to one arm: its picture of the cell round it, the
 * planner that turns a pallet's queue into jobs, and the wire to its
 * controller. It reads the board itself, picks up the pallets on its slots
 * with cases queued, works out drop and way for each case onto the
 * belt line past it, and puts a pallet back when its queue is done. At the
 * end of a line it takes what arrives off the belt onto pallets of its
 * own, one on each free slot in turn; with the last one full it stops,
 * alarm on, and the hub holds the whole floor.
 */
const create = ({
  id,
  hex,
  layout,
  link,
}: Pick<state.Station, 'id' | 'hex' | 'layout' | 'link'>) => {
  const station = state.boot({ id, hex, layout, link });

  station.unlisten = link.listen((report) => {
    return reports.handle(station, report);
  });

  return {
    id,
    get hex() {
      return station.hex;
    },
    layout,
    ...blocked.create(station),
    ...bound.create(station),
    ...buffer.create(station),
    ...clash.create(station),
    ...close.create(station),
    ...drain.create(station),
    ...emptied.create(station),
    ...leave.create(station),
    ...load.create(station),
    ...obstacles.create(station),
    ...clear.create(station),
    ...order.create(station),
    ...pause.create(station),
    ...ready.create(station),
    ...receive.create(station),
    ...relayout.create(station),
    ...relink.create(station),
    ...relocate.create(station),
    ...switching.create(station),
    ...snapshot.create(station),
    ...solids.create(station),
    ...step.create(station),
    ...tick.create(station),
    ...wake.create(station),
  };
};

type Station = ReturnType<typeof create>;

export { create };
export type { Station };
