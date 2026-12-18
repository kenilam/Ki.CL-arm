import type { Floor } from 'arm/hub';
import { NUMBERS, type Goal } from 'arm/policy';

import { goal } from 'arm/training/goal';
import { start } from 'arm/training/start';

import { record } from './record';
import { take } from './take';
import type { Cell } from './types';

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
  const aims = new Map<string, Goal>();
  const stations = new Map<
    string,
    { revision?: number; station: Parameters<typeof goal>[0]['station'] }
  >();
  const cells: Cell[] = [];
  const open = new Set<Cell>();

  for (let count = 0; count * tick < seconds || open.size; count += 1) {
    threads.forEach((thread, arm) => {
      const saved = thread.link.save({ worlds: false });

      record({ open, arm, saved });

      if (count * tick >= seconds) {
        return;
      }

      const known = stations.get(arm);
      const station =
        known && known.revision === saved.plan?.revision
          ? known.station
          : thread.station.save({ worlds: false });
      const aim = goal({ ...saved, station });
      const was = aims.get(arm);

      stations.set(arm, { revision: saved.plan?.revision, station });
      aims.set(arm, aim);

      if (was && was.case !== aim.case) {
        const cell = take({
          thread,
          goal: aim,
          origin: { ...from, arm, time: count * tick },
        });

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
