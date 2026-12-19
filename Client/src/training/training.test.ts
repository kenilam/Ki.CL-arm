import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import * as physics from 'arm/physics';

import { write } from '.';
import { read } from './cases';
import { committed } from './set';
import { differs } from './differs';

await physics.load();

const FOLDER = path.resolve(import.meta.dirname, '../../../training/arm');

test('training/arm holds the scenes, the reference and the outputs for the committed cases and cells our engine writes, numbers within 1e-12 (run make reference)', () => {
  const cells = committed(FOLDER);

  assert.ok(cells, 'training/arm has no reference cells: run make reference');
  Object.entries(
    write({ cases: read(path.join(FOLDER, 'cases')), cells })
  ).forEach(([name, text]) => {
    const committed = readFileSync(path.join(FOLDER, name), 'utf8');

    if (!name.endsWith('.json')) {
      assert.equal(committed, text, name);

      return;
    }

    const found = differs({
      actual: JSON.parse(text),
      expected: JSON.parse(committed),
    });

    assert.equal(found, null, `${name} differs at ${found}`);
  });
});
