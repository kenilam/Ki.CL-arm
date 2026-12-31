import { renameSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

import * as physics from 'arm/physics';
import { write } from 'arm/training/set/lessons';

const {
  values: { cells, lessons, moving },
} = parseArgs({
  options: {
    cells: { type: 'string' },
    lessons: { type: 'string' },
    moving: { type: 'boolean', default: false },
  },
});

if (!cells || !lessons?.endsWith('.f32')) {
  throw new Error('Run lessons with --cells <file> --lessons <file>.f32');
}

await physics.load();

const { ended, ticks, width } = await write({
  cells,
  lessons: `${lessons}.tmp`,
  moving,
});

renameSync(`${lessons}.tmp`, lessons);
writeFileSync(
  lessons.replace(/\.f32$/, '.json'),
  `${JSON.stringify({ width, ticks, ended })}\n`
);
console.log(
  `${cells}: ${ticks} ticks, ${Object.entries(ended)
    .map(([how, count]) => {
      return `${count} ${how}`;
    })
    .join(', ')}`
);
