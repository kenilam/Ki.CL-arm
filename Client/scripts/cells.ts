import path from 'node:path';
import { parseArgs } from 'node:util';

import * as physics from 'arm/physics';
import { build } from 'arm/shared/build';
import { CELLS } from 'arm/training/constants';
import { finish, type Settings, write } from 'arm/training/set';

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    set: { type: 'string' },
    ...Object.fromEntries(
      Object.keys(CELLS).map((name) => {
        return [name, { type: 'string' as const }];
      })
    ),
  },
});
const folder = process.env.ARM_CELLS_FOLDER;

if (!folder) {
  throw new Error('ARM_CELLS_FOLDER is not set in .env');
}

if (!values.set) {
  throw new Error('Run cells with --set <name>');
}

const { set } = values;
const settings = Object.fromEntries(
  Object.entries(CELLS).map(([name, fallback]) => {
    const given = values[name as keyof typeof values];
    const value = given === undefined ? fallback : Number(given);

    const whole = Number.isInteger(fallback);

    if (!(value >= 0) || (whole && !Number.isInteger(value))) {
      throw new Error(
        `--${name} takes a ${whole ? 'whole number' : 'number'}, not ${given}`
      );
    }

    return [name, value];
  })
) as Settings;
const engine = build({ root: path.resolve(import.meta.dirname, '../..') });

const STEPS = {
  write: async () => {
    const task = Number(process.env.CLOUD_RUN_TASK_INDEX ?? 0);
    const tasks = Number(process.env.CLOUD_RUN_TASK_COUNT ?? 1);

    await physics.load();

    const { cells } = await write({
      folder,
      set,
      task,
      tasks,
      build: engine,
      settings,
      played: ({ number, from, cells: taken, seconds }) => {
        const name = 'preset' in from ? from.preset : `seed ${from.seed}`;

        console.log(
          `floor ${number}, ${name}: ${taken.length} ${taken.length === 1 ? 'cell' : 'cells'} in ${seconds.toFixed(1)} s`
        );
      },
    });

    console.log(`task ${task} of ${tasks}: ${cells} cells`);
  },
  finish: async () => {
    await physics.load();

    const index = finish({ folder, set, build: engine });

    const { tasks } = index.settings;
    const cells = index.files.reduce((sum, one) => {
      return sum + one.cells;
    }, 0);

    console.log(
      `${set}: ${cells} cells from ${tasks} ${tasks === 1 ? 'task' : 'tasks'}`
    );
  },
};

const step = STEPS[positionals[0] as keyof typeof STEPS];

if (!step) {
  throw new Error('Run cells with write or finish');
}

await step();
