import type { Floor } from 'arm/hub';
import { NUMBERS } from 'arm/policy';

import { start } from 'arm/training/start';

import { record } from './record';
import type { Cell } from './types';
import { watch } from './watch';

/** Plays `floor` headless for `seconds` of floor time, and takes a cell for an arm each time the goal its station gives it changes to a new case or to rest, at the start of each move of a new kind toward that goal (D303, D376), and at each start near its set-down, its `place` and the case within each of `marks` of its spot (D418), `from` saying where the floor came from. The floor plays on until each cell has what moved by itself for the whole of the judge's time; then each cell's step is counted from its job's end (D382). */
const play = ({
  floor,
  from,
  seconds,
  marks,
}: {
  floor: Floor;
  from: Pick<Cell['origin'], 'floor' | 'queue' | 'build'>;
  seconds: number;
  marks: number[];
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
        watched.get(arm) ?? watch({ thread, origin: { ...from, arm }, marks });
      const taken = watcher({ saved, time, taking: time < seconds });

      watched.set(arm, watcher);
      record({ open, arm, saved });
      taken.forEach((cell) => {
        cells.push(cell);
        open.add(cell);
      });
    });
    hub.tick(steps);
  }

  hub.close();
  Map.groupBy(cells, ({ origin: { arm }, job: { start } }) => {
    return `${arm} ${start}`;
  }).forEach((job) => {
    job.forEach((cell, index) => {
      cell.job.step = job.length - index;
    });
  });

  return cells;
};

export { play };
