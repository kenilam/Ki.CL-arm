import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Box, Solids } from 'arm/protocol';
import { forward, HOME } from 'arm/model/kinematics';

import { build } from './build';
import { look } from './look';
import { mujoco } from './mujoco';
import { place } from './place';
import { touching } from './touching';
import type { World } from './types';

const NOTHING: Solids = { obstacles: [], pallets: [], belts: [] };

/** A world at home with `solids` round the arm. */
const home = (solids: Solids) => {
  const bare = build({ solids: NOTHING, from: null });

  place({ world: bare, joints: HOME });

  return build({ solids, from: bare });
};

/** A cube `half` metres each way round `at`, in the arm's frame. */
const cube = (at: { x: number; y: number; z: number }, half: number): Box => {
  return {
    id: 'cube',
    min: { x: at.x - half, y: at.y - half, z: at.z - half },
    max: { x: at.x + half, y: at.y + half, z: at.z + half },
  };
};

/** How high whatever is there stands at `x` and `z` on the arm's frame, seen from above, or -1 for nothing. */
const height = ({ model, data }: World, x: number, z: number) => {
  const geoms = new mujoco.IntBuffer(1);
  const distances = new mujoco.DoubleBuffer(1);

  mujoco.mj_multiRay(
    model,
    data,
    [z, x, 3],
    [0, 0, -1],
    [0, 0, 1, 1, 0, 0],
    true,
    -1,
    geoms,
    distances,
    null,
    1,
    10
  );

  const [distance] = distances.GetView();

  geoms.delete();
  distances.delete();

  return distance < 0 ? -1 : 3 - distance;
};

test("a cone stands round on its box's floor, as wide as the box and as high", () => {
  const world = home({
    ...NOTHING,
    obstacles: [
      {
        id: 'cone',
        shape: 'cone',
        min: { x: 1, y: 0, z: -0.3 },
        max: { x: 1.6, y: 0.8, z: 0.3 },
      },
    ],
  });

  assert.ok(Math.abs(height(world, 1.31, 0.01) - 0.8) < 0.05);
  assert.ok(Math.abs(height(world, 1.45, 0.01) - 0.4) < 0.02);
  assert.equal(height(world, 1.05, -0.25), -1);
});

test('the sensors meet an obstacle, and not a pallet or a belt in the same place', () => {
  const bare = home(NOTHING);
  const site = bare.sites[0];
  const at: Float64Array = bare.data.site_xpos.subarray(site * 3, site * 3 + 3);
  const axes: Float64Array = bare.data.site_xmat.subarray(
    site * 9,
    site * 9 + 9
  );
  // The site's z axis, out of its sensor, and 0.25 m along it; MuJoCo's x, y and z are the arm's z, x and y.
  const ahead = [0, 1, 2].map((row) => {
    return at[row] + 0.25 * axes[row * 3 + 2];
  });
  const box = cube({ x: ahead[1], y: ahead[2], z: ahead[0] }, 0.05);

  const seen = (solids: Solids) => {
    return look(home(solids))[0];
  };

  assert.deepEqual(
    seen({ ...NOTHING, obstacles: [{ ...box, shape: 'block' }] }).seen,
    ['cube']
  );
  assert.equal(seen({ ...NOTHING, pallets: [box] }).distance, Infinity);
  assert.equal(seen({ ...NOTHING, belts: [box] }).distance, Infinity);
});

test('the arm touches pallets and belts as it touches obstacles', () => {
  const box = cube(forward(HOME), 0.1);

  assert.equal(touching(home(NOTHING)), false);
  assert.equal(
    touching(home({ ...NOTHING, obstacles: [{ ...box, shape: 'block' }] })),
    true
  );
  assert.equal(touching(home({ ...NOTHING, pallets: [box] })), true);
  assert.equal(touching(home({ ...NOTHING, belts: [box] })), true);
});
