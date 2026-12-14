import * as state from 'arm/hub/state';

import * as block from './block';
import * as buffer from './buffer';
import * as cap from './cap';
import * as close from './close';
import * as drain from './drain';
import * as hold from './hold';
import * as laid from './laid';
import * as layouts from './layouts';
import * as load from './load';
import * as move from './move';
import * as obstacles from './obstacles';
import * as place from './place';
import * as plan from './plan';
import * as play from './play';
import * as remove from './remove';
import * as ride from './ride';
import * as save from './save';
import * as structure from './structure';
import * as taken from './taken';
import * as tick from './tick';
import * as walkers from './walkers';

/**
 * The hub: the grid of stations, the belt lines on the floor, and the board
 * of pallets with their plans. Each tick it hands every arm the pallets on
 * its own cell's slots, which only that arm works (D171), and offers a case
 * at a belt's end to the arm there once it's ready. It carries what the
 * arms set on a line to the arm at its end. Made again from `saved`, it
 * goes on from where the floor it came from was (D190).
 */
const create = (
  given: Parameters<typeof state.boot>[0] | Parameters<typeof state.restore>[0]
) => {
  const hub = 'saved' in given ? state.restore(given) : state.boot(given);

  return {
    stations: hub.stations,
    board: hub.board,
    riders: hub.riders,
    running: hub.running,
    loose: hub.loose,
    alarms: hub.alarms,
    ...taken.create(hub),
    ...block.create(hub),
    ...buffer.create(hub),
    ...cap.create(hub),
    ...close.create(hub),
    ...drain.create(hub),
    ...hold.create(hub),
    ...laid.create(hub),
    ...layouts.create(hub),
    ...load.create(hub),
    ...move.create(hub),
    ...obstacles.create(hub),
    ...place.create(hub),
    ...plan.create(hub),
    ...play.create(hub),
    ...remove.create(hub),
    ...ride.create(hub),
    ...save.create(hub),
    ...structure.create(hub),
    ...tick.create(hub),
    ...walkers.create(hub),
  };
};

type Hub = ReturnType<typeof create>;

export { create };
export type { Hub };
