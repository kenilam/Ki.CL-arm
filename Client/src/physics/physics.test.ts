import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Box, Solids } from 'arm/protocol';
import { forward, HOME } from 'arm/model/kinematics';

import { arrange } from './arrange';
import { build } from './build';
import { grip } from './grip';
import { holds } from './holds';
import { meets } from './meets';
import { load, mujoco } from './mujoco';
import { place } from './place';
import { probe } from './probe';
import { release } from './release';
import { touching } from './touching';
import type { World } from './types';
import { withdraw } from './withdraw';

await load();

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

/** A 5 kg case `half` metres each way round `at`. */
const kase = (
  id: string,
  at: { x: number; y: number; z: number },
  half: number
) => {
  return { ...cube(at, half), id, mass: 5 };
};

/** Where case `id`'s centre is, in the arm's frame. */
const centre = ({ data, cases }: World, id: string) => {
  const { body } = [...cases.values()].find((one) => {
    return one.id === id;
  })!;
  const [z, x, y] = data.xpos.subarray(body * 3, body * 3 + 3);

  return { x, y, z };
};

/** How far apart two points are, in metres. */
const apart = (
  a: { x: number; y: number; z: number },
  b: { x: number; y: number; z: number }
) => {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
};

/** Steps `world` a second on. */
const wait = ({ model, data }: World) => {
  Array.from({ length: 500 }).forEach(() => {
    mujoco.mj_step(model, data);
  });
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

test('the arm touches pallets and belts as it touches obstacles', () => {
  const box = cube(forward(HOME), 0.1);
  const touches = (solids: Solids) => {
    return touching({ world: home(solids), target: null });
  };

  assert.equal(touches(NOTHING), false);
  assert.equal(
    touches({ ...NOTHING, obstacles: [{ ...box, shape: 'block' }] }),
    true
  );
  assert.equal(touches({ ...NOTHING, pallets: [box] }), true);
  assert.equal(touches({ ...NOTHING, belts: [box] }), true);
});

test('a case stands where its station puts it, and goes back there when the world is built again', () => {
  const pallet = cube({ x: 1.5, y: 0.075, z: 0 }, 0.075);
  const resting = { x: 1.5, y: 0.3, z: 0 };
  const falling = { x: 1.5, y: 0.6, z: 0.5 };
  const solids = {
    ...NOTHING,
    pallets: [pallet],
    cases: [kase('resting', resting, 0.15), kase('falling', falling, 0.15)],
  };
  const world = home(solids);

  wait(world);
  assert.ok(apart(centre(world, 'resting'), resting) < 0.002);
  assert.ok(centre(world, 'falling').y < 0.2);
  assert.ok(
    apart(centre(build({ solids, from: world }), 'falling'), falling) < 1e-9
  );
});

test('a gripped case hangs from the pad, through a rebuild, until it is let go', () => {
  const pad = forward(HOME);
  const world = home({
    ...NOTHING,
    cases: [kase('held', { ...pad, y: pad.y - 0.15 }, 0.15)],
  });

  grip({ world, id: 'held' });
  const hung = centre(world, 'held');

  wait(world);
  const before = centre(world, 'held');

  assert.ok(apart(before, hung) < 0.005);

  const again = build({
    solids: {
      ...NOTHING,
      cases: [kase('held', { x: 1.5, y: 0.6, z: 0 }, 0.15)],
    },
    from: world,
  });

  assert.ok(apart(centre(again, 'held'), before) < 1e-9);
  wait(again);
  assert.ok(apart(centre(again, 'held'), hung) < 0.005);

  release({ world: again, id: 'held' });
  wait(again);
  assert.ok(centre(again, 'held').y < hung.y - 0.1);
});

test('the pad may touch the case it carries and the one it works; the carried case may touch the pile only while the arm works a case, and an obstacle never', () => {
  const pad = forward(HOME);
  const taken = kase('taken', { ...pad, y: pad.y - 0.145 }, 0.15);
  const below = { ...pad, y: pad.y - 0.44 };
  const touches = (solids: Solids, target: string | null, held: boolean) => {
    const world = home(solids);

    if (held) {
      grip({ world, id: 'taken' });
    }

    return touching({ world, target });
  };
  const pile = { ...NOTHING, cases: [taken, kase('pile', below, 0.15)] };
  const obstacle = {
    ...NOTHING,
    cases: [taken],
    obstacles: [{ ...cube(below, 0.15), shape: 'block' as const }],
  };

  assert.equal(touches({ ...NOTHING, cases: [taken] }, 'taken', false), false);
  assert.equal(touches({ ...NOTHING, cases: [taken] }, null, false), true);
  assert.equal(touches(pile, 'taken', true), false);
  assert.equal(touches(pile, null, true), true);
  assert.equal(touches(obstacle, 'taken', true), true);
});

test('a probe finds what the arm and its load come near, and nothing among the cases themselves', () => {
  const pad = forward(HOME);
  const beside = { x: pad.x, y: pad.y - 0.15, z: pad.z + 0.32 };
  const below = { x: pad.x, y: pad.y - 0.48, z: pad.z };
  const world = home({
    ...NOTHING,
    pallets: [cube({ ...below, y: below.y - 0.2 }, 0.05)],
    cases: [
      kase('beside', beside, 0.15),
      kase('below', below, 0.15),
      kase('carried', { x: 1.5, y: 0.5, z: 0 }, 0.15),
    ],
  });
  const near = (carried: boolean) => {
    return meets({
      world,
      joints: HOME,
      carried: carried
        ? { id: 'carried', offset: { x: 0, y: -0.15, z: 0 }, yaw: 0 }
        : undefined,
    });
  };

  probe({ world, margin: 0.05 });
  arrange({
    world,
    cases: [
      { id: 'beside', at: beside, yaw: 0 },
      { id: 'below', at: below, yaw: 0 },
    ],
  });

  assert.deepEqual(near(false), []);
  assert.ok(apart(centre(world, 'carried'), { x: 0, y: -100, z: 0 }) < 1e-9);

  const found = near(true);

  assert.ok(
    apart(centre(world, 'carried'), { ...pad, y: pad.y - 0.15 }) < 1e-9
  );
  assert.deepEqual(
    [
      ...new Set(
        found.map(({ part, near }) => {
          return `${part} ${JSON.stringify(near)}`;
        })
      ),
    ].sort(),
    ['load {"case":"below"}', 'load {"case":"beside"}']
  );
});

test('a case squarely on another holds for half a second, and one mostly past its edge falls', () => {
  // Far from the arm, which takes no part.
  const under = kase('under', { x: 10, y: 0.2, z: 0 }, 0.2);
  const over = kase('over', { x: 10, y: 0.6, z: 0 }, 0.2);
  const world = build({
    solids: { ...NOTHING, cases: [under, over] },
    from: null,
  });

  withdraw({ world });

  const standing = (shift: number) => {
    const steps = holds({
      world,
      cases: [
        { id: 'under', at: { x: 10, y: 0.2, z: 0 }, yaw: 0 },
        { id: 'over', at: { x: 10 + shift, y: 0.6, z: 0 }, yaw: 0 },
      ],
      seconds: 0.5,
      every: 25,
    });

    for (;;) {
      const next = steps.next();

      if (next.done) {
        return next.value;
      }
    }
  };

  assert.ok(standing(0));
  assert.ok(!standing(0.24));
  assert.ok(standing(0), 'each try starts afresh');
});
