import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import * as physics from 'arm/physics';

import { write } from '.';

await physics.load();

const FOLDER = path.resolve(import.meta.dirname, '../../../training/arm');

test('training/arm holds the scenes and the reference our engine writes (run make reference)', () => {
  Object.entries(write()).forEach(([name, text]) => {
    assert.equal(readFileSync(path.join(FOLDER, name), 'utf8'), text, name);
  });
});
