import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import * as physics from 'arm/physics';

import { write } from '.';
import { read } from './cases';

await physics.load();

const FOLDER = path.resolve(import.meta.dirname, '../../../training/arm');

test('training/arm holds the scenes, the reference and the outputs for the committed cases our engine writes (run make reference)', () => {
  Object.entries(write({ cases: read(path.join(FOLDER, 'cases')) })).forEach(
    ([name, text]) => {
      assert.equal(readFileSync(path.join(FOLDER, name), 'utf8'), text, name);
    }
  );
});
