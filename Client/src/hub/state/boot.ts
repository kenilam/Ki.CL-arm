import type { Target } from 'arm/hub/board';
import * as lines from 'arm/hub/lines';
import * as stations from 'arm/hub/stations';
import * as targets from 'arm/hub/targets';

import type { Hub, Riding } from './hub';

/** A hub for `cells` and `lines`: its lines laid and checked, and a station on every cell. */
const boot = ({
  cells,
  lines: given,
  connect,
  feed = () => {},
}: Pick<Hub, 'cells' | 'lines' | 'connect'> & Partial<Pick<Hub, 'feed'>>) => {
  const found = new Map<string, Target>();
  const hub: Hub = {
    cells,
    lines: given,
    connect,
    feed,
    floor: [],
    stations: new Map(),
    targets: found,
    riders: new Map<string, Riding[]>(),
    running: new Map(),
    alarms: new Set(),
    blocks: [],
    events: [],
    board: targets.board(found),
  };

  lines.lay(hub);
  stations.build(hub);

  return hub;
};

export { boot };
