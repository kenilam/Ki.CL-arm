import {
  createWriteStream,
  existsSync,
  mkdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';

import { files } from './files';
import { numbers } from './floors';
import { needs } from './needs';
import { most, type Stock } from './stock';
import { type Played, text } from './text';
import type { Counts, Settings } from './types';

const write = async ({
  folder,
  set,
  task,
  tasks,
  build,
  settings,
  played,
}: {
  folder: string;
  set: string;
  task: number;
  tasks: number;
  build: string;
  settings: Settings;
  played: (floor: Played) => void;
}) => {
  const at = files({ folder, set });

  if (existsSync(at.index)) {
    throw new Error(`${set} is finished; write it under a new name`);
  }

  [at.cells(task), at.counts(task)].forEach((file) => {
    return mkdirSync(path.dirname(file), { recursive: true });
  });
  rmSync(at.counts(task), { force: true });

  const stocks: Stock[] = [];

  await pipeline(
    Readable.from(
      text({
        numbers: numbers({ task, tasks, settings }),
        settings,
        played: (floor) => {
          stocks.push(...floor.cells.map(needs));
          played(floor);
        },
      })
    ),
    createGzip(),
    createWriteStream(at.cells(task))
  );

  const counts: Counts = {
    task,
    tasks,
    build,
    settings,
    cells: stocks.length,
    stock: most(stocks),
  };

  writeFileSync(at.counts(task), `${JSON.stringify(counts)}\n`);

  return counts;
};

export { write };
