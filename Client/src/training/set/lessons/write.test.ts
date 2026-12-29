import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { gzipSync } from 'node:zlib';

import * as physics from 'arm/physics';
import { floor, ONE_PALLET } from 'arm/presets';
import { CELLS } from 'arm/training/constants';
import { play } from 'arm/training/set/cells/play';

import { lesson } from './lesson';
import { write } from './write';

await physics.load();

test('a file of cells is written as a row a tick, what the policy reads and then the move, from the lessons that end done (D447)', async () => {
  let queue: string[] = [];
  const near = play({
    floor: floor({
      preset: ONE_PALLET,
      pick: (ids) => {
        queue = ids.slice(0, 1);

        return queue;
      },
    }),
    from: { floor: { preset: ONE_PALLET.id }, queue, build: 0 },
    seconds: 25,
    marks: [CELLS.far, CELLS.near],
  }).find(({ arm, difficulty: { distances } }) => {
    return (
      arm.holding !== null &&
      distances.spot !== null &&
      distances.spot <= CELLS.near
    );
  });

  assert.ok(near);

  const { spot } = near.goal;

  assert.ok(spot);

  // A spot out of the arm's reach, which no lesson from this cell ends done at.
  const far = {
    ...near,
    goal: { ...near.goal, spot: { ...spot, at: { ...spot.at, x: 50 } } },
  };
  const folder = mkdtempSync(path.join(tmpdir(), 'lessons-'));
  const [cells, lessons] = ['cells.jsonl.gz', 'lessons.f32'].map((name) => {
    return path.join(folder, name);
  });

  writeFileSync(
    cells,
    gzipSync(
      [near, far]
        .map((cell) => {
          return `${JSON.stringify(cell)}\n`;
        })
        .join('')
    )
  );

  const { ended, ticks, width } = await write({
    cells,
    lessons,
    moving: false,
  });
  const { steps } = lesson({ cell: near, moving: false });
  const bytes = readFileSync(lessons);
  const rows = new Float32Array(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
  );

  assert.equal(ended.done, 1);
  assert.equal(
    Object.values(ended).reduce((sum, count) => {
      return sum + count;
    }),
    2
  );
  assert.equal(ticks, steps.length);
  assert.deepEqual(
    rows,
    new Float32Array(
      steps.flatMap(({ observation, numbers }) => {
        return [...observation, ...numbers];
      })
    )
  );
  assert.equal(rows.length, ticks * width);
});
