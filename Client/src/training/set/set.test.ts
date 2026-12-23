import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';

import * as physics from 'arm/physics';
import { PRESETS } from 'arm/presets';

import { finish, type Played, write } from '.';
import type { Cell } from './cells';
import { files } from './files';
import { numbered, numbers } from './floors';
import { needs } from './needs';

await physics.load();

const SETTINGS = {
  floors: 1,
  seconds: 5,
  presets: 1,
  first: 0,
  far: 0.3,
  near: 0.05,
};

test("the set's floors are numbered, the presets first and then recipes seeded from the first seed, and dealt to the tasks in turn (D328)", () => {
  const settings = {
    ...SETTINGS,
    floors: 3,
    seconds: 60,
    presets: 2,
    first: 100,
  };

  assert.deepEqual(numbers({ task: 1, tasks: 4, settings }), [1, 5, 9]);
  assert.deepEqual(
    [0, 1, 2, 7, 8, 9].map((number) => {
      return numbered({ number, settings }).from;
    }),
    [
      { preset: PRESETS[0].id },
      { preset: PRESETS[0].id },
      { preset: PRESETS[1].id },
      { preset: PRESETS[3].id },
      { seed: 108 },
      { seed: 109 },
    ]
  );
});

test("a cell needs its own cases, pallets, belts and boxes, its cones by size, and the most other arms' cases and walkers at once (D304, D325)", () => {
  const box = (id: string, [x, y, z]: number[]) => {
    return { id, min: { x: 0, y: 0, z: 0 }, max: { x, y, z } };
  };
  const other = {
    id: 'other',
    size: [0.3, 0.3, 0.3] as [number, number, number],
    at: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
  };
  const walker = {
    id: 'walker',
    at: { x: 0, z: 0 },
    height: 1.75,
    velocity: { x: 0, z: 0 },
  };

  assert.deepEqual(
    needs({
      world: {
        obstacles: [
          { ...box('block', [0.4, 0.4, 0.4]), shape: 'block' },
          { ...box('small', [0.3, 0.4, 0.3]), shape: 'cone' },
          { ...box('also', [0.3, 0.4, 0.3]), shape: 'cone' },
          { ...box('large', [0.7, 1, 0.7]), shape: 'cone' },
        ],
        pallets: [box('pallet', [1, 0.1, 1])],
        belts: [],
        cases: [],
      },
      moving: [
        { others: [other], walkers: [] },
        { others: [other, other], walkers: [walker] },
      ],
    }),
    {
      cases: 0,
      pallets: 1,
      belts: 0,
      boxes: 1,
      cones: [
        { radius: 0.15, height: 0.4, count: 2 },
        { radius: 0.35, height: 1, count: 1 },
      ],
      spares: 2,
      walkers: 1,
    }
  );
});

test('a set is written by its tasks, each marking it finished with its counts, and the second step writes its scene and index only once every task has, then refuses it (D304, D305, D330, D331)', async () => {
  const folder = mkdtempSync(path.join(tmpdir(), 'cells-'));
  const at = files({ folder, set: 'set' });
  const played: Played[] = [];
  const task = (number: number) => {
    return write({
      folder,
      set: 'set',
      task: number,
      tasks: 2,
      build: 'test',
      settings: SETTINGS,
      played: (floor) => {
        played.push(floor);
      },
    });
  };
  const counts = [await task(0)];

  assert.throws(() => {
    return finish({ folder, set: 'set', build: 'test' });
  }, /missing tasks 1/);

  counts.push(await task(1));

  const written = readFileSync(at.counts(1), 'utf8');

  writeFileSync(at.counts(1), written.replace('"test"', '"other"'));
  assert.throws(() => {
    return finish({ folder, set: 'set', build: 'test' });
  }, /tasks 1 were written by another build/);
  writeFileSync(at.counts(1), written);

  const index = finish({ folder, set: 'set', build: 'test' });
  const cells: Cell[][] = [0, 1].map((number) => {
    return JSON.parse(gunzipSync(readFileSync(at.cells(number))).toString());
  });

  assert.deepEqual(
    played.map(({ number, cells: taken }) => {
      return { number, cells: taken.length };
    }),
    [0, 1].map((number) => {
      return { number, cells: cells[number].length };
    })
  );
  assert.ok(cells.flat().length > 0);
  cells.forEach((list, number) => {
    list.forEach(({ origin }) => {
      assert.deepEqual(origin.floor, { preset: PRESETS[number].id });
      assert.equal(origin.build, number);
    });
  });
  assert.deepEqual(index.files, [
    { file: 'cells/0.json.gz', cells: cells[0].length },
    { file: 'cells/1.json.gz', cells: cells[1].length },
  ]);
  assert.equal(
    index.stock.cases,
    Math.max(
      ...counts.map(({ stock }) => {
        return stock.cases;
      })
    )
  );
  assert.ok(
    physics.mujoco.MjModel.from_xml_string(readFileSync(at.scene, 'utf8'))
  );
  await assert.rejects(task(0), /finished/);
  assert.throws(() => {
    return finish({ folder, set: 'set', build: 'test' });
  }, /finished/);
});
