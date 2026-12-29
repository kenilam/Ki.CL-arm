import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { promisify } from 'node:util';

import { CELLS } from 'arm/training/constants';

const run = promisify(execFile);
const root = path.resolve(import.meta.dirname, '..');

const write = async (...given: string[]) => {
  const folder = mkdtempSync(path.join(tmpdir(), 'cells-'));

  await run(
    'yarn',
    [
      'tsx',
      '--tsconfig',
      'tsconfig.json',
      '--import',
      './scripts/raw.mjs',
      'scripts/cells.ts',
      'write',
      '--set',
      'one',
      ...given,
    ],
    {
      cwd: root,
      env: {
        ...process.env,
        ARM_CELLS_FOLDER: folder,
        CLOUD_RUN_TASK_INDEX: '0',
        CLOUD_RUN_TASK_COUNT: '1',
      },
    }
  );

  return JSON.parse(
    readFileSync(path.join(folder, 'one', 'counts', '0.json'), 'utf8')
  ).settings;
};

test('a set is written with the settings given, a distance in parts of a metre among them, and the defaults for the rest', async () => {
  assert.deepEqual(await write('--floors', '0', '--far', '0.25'), {
    ...CELLS,
    floors: 0,
    far: 0.25,
  });
});

test('a setting whose default is whole refuses a part of one', async () => {
  await assert.rejects(write('--floors', '1.5'), {
    message: /--floors takes a whole number, not 1\.5/,
  });
});

test('a setting refuses what is no number, or one below zero', async () => {
  await assert.rejects(write('--floors', '0', '--far', 'near'), {
    message: /--far takes a number, not near/,
  });
  await assert.rejects(write('--floors', '0', '--near=-1'), {
    message: /--near takes a number, not -1/,
  });
});
