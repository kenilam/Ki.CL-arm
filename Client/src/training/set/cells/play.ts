import type { Floor } from 'arm/hub';
import { NUMBERS } from 'arm/policy';

import { start } from 'arm/training/start';

import { record } from './record';
import type { Cell } from './types';
import { watch } from './watch';

/** Plays `floor` headless for `seconds` of floor time, and takes a cell for an arm each time the goal its station gives it changes to a new case or to rest (D303), `from` saying where the floor came from. The floor plays on until each cell has what moved by itself for the whole of the judge's time. */
const play = ({
  floor,
  from,
  seconds,
}: {
  floor: Floor;
  from: Pick<Cell['origin'], 'floor' | 'queue' | 'build'>;
  seconds: number;
}) => {
  const { hub, threads } = start(floor);
  const { steps, tick: step } = NUMBERS;
  const tick = steps * step;
  const watched = new Map<string, ReturnType<typeof watch>>();
  const cells: Cell[] = [];
  const open = new Set<Cell>();

  for (let count = 0; count * tick < seconds || open.size; count += 1) {
    const time = count * tick;

    threads.forEach((thread, arm) => {
      const saved = thread.link.save({ worlds: false });
      const watcher =
        watched.get(arm) ?? watch({ thread, origin: { ...from, arm } });
      const cell = watcher({ saved, time, taking: time < seconds });

      watched.set(arm, watcher);
      record({ open, arm, saved });

      if (cell) {
        cells.push(cell);
        open.add(cell);
      }
    });
    hub.tick(steps);
  }

  hub.close();

  return cells;
};

export { play };
