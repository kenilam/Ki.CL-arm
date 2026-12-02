import type { Box, Link } from 'arm/protocol';
import type { Hex } from 'arm/grid/hex';
import { SLOT } from 'arm/grid/layout';
import type { Board, Capacity } from 'arm/hub/board';

import * as belts from './belts';
import * as clock from './clock';
import * as commands from './commands';
import type { Rider } from './events';
import * as links from './links';
import * as obstacles from './obstacles';
import * as reports from './reports';
import * as state from './state';
import * as watchers from './watchers';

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
    blocked: () => {
      return belts.blocked(station);
    },
    close: () => {
      return links.close(station);
    },
    configure: (next: Capacity) => {
      return commands.configure(station, next);
    },
    drain: () => {
      return watchers.drain(station);
    },
    load: (catalogue: Box[]) => {
      return commands.load(station, catalogue);
    },
    obstacles: (catalogue: Box[], moved: boolean) => {
      return obstacles.update(station, catalogue, moved);
    },
    clear: (belt: string) => {
      return belts.clear(station, belt);
    },
    order: (target: string, line: string, to: Hex | null = null) => {
      return commands.order(station, target, line, to);
    },
    pause: (on: boolean) => {
      return commands.pause(station, on);
    },
    ready: (belt: string) => {
      return belts.ready(station, belt);
    },
    receive: (rider: Rider) => {
      return belts.receive(station, rider);
    },
    relink: (to: Link) => {
      return links.relink(station, to);
    },
    switching: () => {
      return links.switching(station);
    },
    snapshot: () => {
      return watchers.snapshot(station);
    },
    tick: (
      dt: number,
      board?: Board,
      riders: Rider[] = [],
      moving: string[] = []
    ) => {
      return clock.tick(station, dt, board, riders, moving);
    },
    wake: () => {
      return links.wake(station);
    },
  };
};

type Station = ReturnType<typeof create>;

export { SLOT, create };
export type { Station };
