import { transfer } from 'arm/trial/home/workspace/context/motion';
import { remove } from 'arm/trial/home/workspace/context/world';

import { highest } from './highest';
import { surroundings } from './surroundings';
import { top } from './top';
import type { Progress } from './types';

const pickUp = (progress: Progress, id: string) => {
  const own = progress.cell.cases[id];
  const pick = top(own);
  const reach = transfer(
    progress.from,
    pick,
    [progress.facing, 0],
    undefined,
    surroundings(progress.cell, id),
    highest(progress.cell, id),
    { rise: progress.inContact, fall: true }
  );

  if ('blocked' in reach) {
    return reach;
  }

  // The pad now takes the case where it stands; its reach turned the pad to face 0.
  progress.from = pick;
  progress.facing = 0;
  progress.cell = remove(progress.cell, id);

  return { own, waypoints: reach.waypoints };
};

export { pickUp };
