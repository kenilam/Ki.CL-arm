import { floor, randomSet } from 'arm/presets';

import { type Cell, play } from './cells';
import { numbered } from './floors';
import type { Settings } from './types';

type Played = {
  number: number;
  from: Cell['origin']['floor'];
  cells: Cell[];
  seconds: number;
};

function* text({
  numbers,
  settings,
  played,
}: {
  numbers: number[];
  settings: Settings;
  played: (floor: Played) => void;
}) {
  let written = 0;

  yield '[';

  for (const number of numbers) {
    const started = performance.now();
    const { preset, from } = numbered({ number, settings });
    let queue: string[] = [];
    const built = floor({
      preset,
      pick: (ids) => {
        queue = randomSet(Math.random)(ids);

        return queue;
      },
    });
    const cells = play({
      floor: built,
      from: { floor: from, queue, build: number },
      seconds: settings.seconds,
      marks: [settings.far, settings.near],
    });

    for (const cell of cells) {
      yield `${written ? ',' : ''}${JSON.stringify(cell)}`;
      written += 1;
    }

    played({
      number,
      from,
      cells,
      seconds: (performance.now() - started) / 1000,
    });
  }

  yield ']';
}

export { text };
export type { Played };
