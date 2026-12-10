import type { Layout } from 'arm/grid/layout';
import { transfer } from 'arm/station/motion';
import { remove } from 'arm/station/world';

import { envelope } from './envelope';
import { highest } from './highest';
import { surroundings } from './surroundings';
import { top } from './top';
import type { Progress } from './types';

/** Over to the case and down onto it, the pad turned to the case's own heading, played forward; or what blocks the way. A case propped on an edge has no face up for the pad (D178). */
const pickUp = (layout: Layout, progress: Progress, id: string) => {
  const { cell, from, facing } = progress;
  const own = cell.cases[id];

  if (own.propped) {
    return {
      blocked: () => {
        return [];
      },
    };
  }

  const pick = top(own);
  const reach = transfer(
    from,
    pick,
    [facing, own.yaw],
    undefined,
    surroundings(cell, id),
    Math.max(highest(cell, id), envelope(layout)) + (cell.headroom ?? 0),
    { rise: progress.touching, fall: true }
  );

  if ('blocked' in reach) {
    return reach;
  }

  progress.from = pick;
  progress.facing = own.yaw;
  progress.cell = remove(cell, id);

  return { own, waypoints: reach.waypoints };
};

export { pickUp };
