import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Box, Solids } from 'arm/protocol';
import * as arm from 'arm/model/arm';
import { HOME } from 'arm/model/kinematics';
import { build, mujoco, place } from 'arm/physics';

import { look } from './look';
import * as physics from 'arm/physics';

await physics.load();

const NOTHING: Solids = { obstacles: [], pallets: [], belts: [], cases: [] };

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

test('the sensors meet an obstacle, and not a pallet or a belt in the same place', () => {
  const bare = home(NOTHING);
  const site = mujoco.mj_name2id(
    bare.model,
    mujoco.mjtObj.mjOBJ_SITE.value,
    arm.MODEL.sensors[0].id
  );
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
