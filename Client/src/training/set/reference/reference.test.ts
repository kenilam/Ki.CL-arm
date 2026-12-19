import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';

import * as physics from 'arm/physics';
import { world as read } from 'arm/training/set/cells/world';
import { differs } from 'arm/training/differs';

import { committed } from '.';
import { built } from './built';

await physics.load();

const FOLDER = path.resolve(import.meta.dirname, '../../../../../training/arm');

test("a world built from a reference cell holds the cell's world as the floor's did, every case where it stood, moving as it moved, and the arm where it stood (D306)", () => {
  const cells = committed(FOLDER);

  assert.ok(cells?.length);
  cells.forEach((cell) => {
    const world = built(cell);
    const found = differs({
      actual: read(physics.save(world)),
      expected: cell.world,
    });

    assert.equal(found, null, `differs at ${found}`);
    assert.deepEqual(
      Array.from(world.data.qpos.subarray(0, cell.arm.joints.length)),
      cell.arm.joints
    );
    physics.free(world);
  });
});
