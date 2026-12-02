import type { Capacity } from 'arm/hub/board';
import * as reports from 'arm/station/reports';
import * as state from 'arm/station/state';

import { blocked } from './blocked';
import { clear } from './clear';
import { close } from './close';
import { configure } from './configure';
import { drain } from './drain';
import { load } from './load';
import { obstacles } from './obstacles';
import { order } from './order';
import { pause } from './pause';
import { ready } from './ready';
import { receive } from './receive';
import { relink } from './relink';
import { snapshot } from './snapshot';
import { switching } from './switching';
import { tick } from './tick';
import { wake } from './wake';

/**
 * The software fitted to one arm: its picture of the cell round it, the
 * planner that turns a pallet's queue into jobs, and the wire to its
 * controller. It reads the board itself, picks up the pallets on its slots
 * that it has capacity for, works out drop and way for each case onto the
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
  capacity = { targets: 1, period: 60 },
}: Pick<state.Station, 'id' | 'hex' | 'layout' | 'link'> & {
  capacity?: Capacity;
}) => {
  const station = state.boot({ id, hex, layout, link, capacity });

  station.unlisten = link.listen((report) => {
    return reports.handle(station, report);
  });

  return {
    id,
    hex,
    layout,
    blocked: blocked(station),
    close: close(station),
    configure: configure(station),
    drain: drain(station),
    load: load(station),
    obstacles: obstacles(station),
    clear: clear(station),
    order: order(station),
    pause: pause(station),
    ready: ready(station),
    receive: receive(station),
    relink: relink(station),
    switching: switching(station),
    snapshot: snapshot(station),
    tick: tick(station),
    wake: wake(station),
  };
};

type Station = ReturnType<typeof create>;

export { create };
export type { Station };
