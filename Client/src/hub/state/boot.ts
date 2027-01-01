import type { Target } from 'arm/hub/board';
import * as lines from 'arm/hub/lines';
import * as room from 'arm/hub/room';
import * as stations from 'arm/hub/stations';
import * as targets from 'arm/hub/targets';

import type { Hub, Riding } from './hub';

/** A hub for `cells` and `lines`: its lines laid and checked, and a station on every cell. */
const boot = ({
  cells,
  lines: given,
  connect,
  obstacles = [],
  policy = null,
}: Pick<Hub, 'cells' | 'lines' | 'connect'> & {
  obstacles?: Hub['blocks'];
  policy?: Hub['policy'];
}) => {
  const found = new Map<string, Target>();
  const hub: Hub = {
    cells,
    lines: given,
    policy,
    leaving: { cells: new Set(), lines: new Set() },
    laid: 0,
    connect,
    floor: [],
    bounds: { min: { x: 0, z: 0 }, max: { x: 0, z: 0 } },
    stations: new Map(),
    told: new WeakMap(),
    shown: new WeakMap(),
    targets: found,
    riders: new Map<string, Riding[]>(),
    running: new Map(),
    alarms: new Set(),
    held: false,
    playing: true,
    cap: Infinity,
    view: null,
    waiting: new Set(),
    standing: new Set(),
    placed: [],
    blocks: [],
    walkers: new Map(),
    dragging: null,
    grid: null,
    walled: new Set(),
    stepped: { took: 0, walkers: new Map() },
    events: [],
    unreached: new Set(),
    loose: new Map(),
    stranded: new Set(),
    board: targets.board(found),
  };

  lines.lay(hub);
  stations.build(hub);
  hub.bounds = room.bounds({ lines: hub.floor, obstacles, stations: cells });

  return hub;
};

export { boot };
