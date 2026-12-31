import { closeSync, createReadStream, openSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { createGunzip } from 'node:zlib';

import { lesson } from './lesson';

/** Records a lesson from each cell in `cells`, gzipped with one a line, into `lessons`: a row of 32-bit floats a tick, what the policy would read and then the rules arm's move as its six numbers (D447). Only lessons that end done are kept, since a copy learns from every one. Gives how the lessons ended and how long a row is. */
const write = async ({
  cells,
  lessons,
  moving,
}: {
  cells: string;
  lessons: string;
  moving: boolean;
}) => {
  const to = openSync(lessons, 'w');
  const ended: Record<string, number> = {};
  let ticks = 0;
  let width = 0;

  for await (const line of createInterface({
    input: createReadStream(cells).pipe(createGunzip()),
  })) {
    const { verdict, reason, steps } = lesson({
      cell: JSON.parse(line),
      moving,
    });
    const how = reason ?? verdict;

    ended[how] = (ended[how] ?? 0) + 1;

    if (verdict === 'done') {
      const rows = steps.map(({ observation, numbers }) => {
        return [...observation, ...numbers];
      });

      width = rows[0].length;
      ticks += rows.length;
      writeFileSync(to, new Uint8Array(new Float32Array(rows.flat()).buffer));
    }
  }

  closeSync(to);

  return { ended, ticks, width };
};

export { write };
