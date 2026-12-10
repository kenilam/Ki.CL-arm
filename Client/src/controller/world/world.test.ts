import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Box, Solids } from 'arm/protocol';
import * as arm from 'arm/model/arm';
import { HOME } from 'arm/model/kinematics';
import { build, mujoco, place } from 'arm/physics';

import { look } from './look';
import { moved } from './moved';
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

test('a world says where each case stands once, then again only once it has moved a millimetre or turned half a degree (D178)', () => {
  const world = build({
    solids: {
      ...NOTHING,
      cases: [{ ...cube({ x: 3, y: 0.2, z: 0 }, 0.2), id: 'c1', mass: 5 }],
    },
    from: null,
  });
  const said = new Map();
  const ids = () => {
    return moved({ world, said }).map(({ id }) => {
      return id;
    });
  };
  const shift = (index: number, by: number) => {
    const at =
      world.model.jnt_qposadr[
        world.model.body_jntadr[[...world.cases.values()][0].body]
      ];

    world.data.qpos[at + index] += by;
  };

  assert.deepEqual(ids(), ['c1']);
  assert.deepEqual(ids(), []);

  shift(0, 0.0005);
  assert.deepEqual(ids(), [], 'half a millimetre is not a move');

  shift(0, 0.0007);
  assert.deepEqual(
    ids(),
    ['c1'],
    'a millimetre and more since it was last said is'
  );

  shift(3, -0.00002);
  shift(6, 0.006);
  assert.deepEqual(ids(), ['c1'], 'so is a turn past half a degree');
});
