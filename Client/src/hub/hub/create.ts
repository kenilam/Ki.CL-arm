import * as state from 'arm/hub/state';

import * as block from './block';
import * as close from './close';
import * as configure from './configure';
import * as drain from './drain';
import * as laid from './laid';
import * as layouts from './layouts';
import * as load from './load';
import * as obstacles from './obstacles';
import * as place from './place';
import * as plan from './plan';
import * as relink from './relink';
import * as remove from './remove';
import * as ride from './ride';
import * as structure from './structure';
import * as taken from './taken';
import * as tick from './tick';
import * as wake from './wake';

/**
 * The hub: the grid of stations, the belt lines on the floor, and the board
 * of pallets with their plans. It assigns nothing. It puts pallets on the
 * board and sets each arm's capacity; the arms pick up what they can reach.
 * It carries what the arms set on a line to the arm at its end.
 */
const create = (given: Parameters<typeof state.boot>[0]) => {
  const hub = state.boot(given);

  return {
    stations: hub.stations,
    board: hub.board,
    riders: hub.riders,
    running: hub.running,
    ...taken.create(hub),
    ...block.create(hub),
    ...close.create(hub),
    ...configure.create(hub),
    ...drain.create(hub),
    ...laid.create(hub),
    ...layouts.create(hub),
    ...load.create(hub),
    ...obstacles.create(hub),
    ...place.create(hub),
    ...plan.create(hub),
    ...relink.create(hub),
    ...remove.create(hub),
    ...wake.create(hub),
    ...ride.create(hub),
    ...structure.create(hub),
    ...tick.create(hub),
  };
};

type Hub = ReturnType<typeof create>;

export { create };
export type { Hub };
