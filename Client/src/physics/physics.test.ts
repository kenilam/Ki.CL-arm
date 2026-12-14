import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Box, Obstacle, Placement, Solids } from 'arm/protocol';
import { forward, HOME } from 'arm/model/kinematics';

import { arrange } from './arrange';
import { build } from './build';
import { GROUPS } from './constants';
import { grip } from './grip';
import { holds } from './holds';
import { level } from './level';
import { meets } from './meets';
import { park } from './park';
import { load, mujoco } from './mujoco';
import { place } from './place';
import { placements } from './placements';
import { probe } from './probe';
import { release } from './release';
import { restore } from './restore';
import { save } from './save';
import { show } from './show';
import { stride } from './stride';
import { take } from './take';
import { touches } from './touches';
import type { World } from './types';
import { walk } from './walk';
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

/** How fast case `id` moves along each axis, in metres a second. */
const speed = ({ model, data, cases }: World, id: string) => {
  const { body } = [...cases.values()].find((one) => {
    return one.id === id;
  })!;
  const at = model.jnt_dofadr[model.body_jntadr[body]];

  return [...data.qvel.subarray(at, at + 3)];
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

test('an obstacle moved or turned is moved by hand, and one added, removed or resized, or a pallet changed, needs the world built again (D184)', () => {
  const wall: Obstacle = {
    id: 'wall',
    shape: 'wall',
    min: { x: 1.4, y: 0, z: -0.6 },
    max: { x: 1.6, y: 0.5, z: 0.6 },
  };
  const solids = { ...NOTHING, obstacles: [wall] };
  const world = home(solids);
  const moved = {
    ...wall,
    min: { ...wall.min, x: 2.4 },
    max: { ...wall.max, x: 2.6 },
  };
  const turned = { ...moved, yaw: Math.PI / 2 };

  assert.ok(Math.abs(height(world, 1.5, 0.5) - 0.5) < 1e-6);
  assert.ok(take({ world, solids: { ...solids, obstacles: [moved] } }));
  assert.equal(height(world, 1.5, 0.5), -1, 'gone from where it stood');
  assert.ok(
    Math.abs(height(world, 2.5, 0.5) - 0.5) < 1e-6,
    'standing where it was moved'
  );

  assert.ok(take({ world, solids: { ...solids, obstacles: [turned] } }));
  assert.equal(height(world, 2.5, 0.5), -1, 'turned away from there');
  assert.ok(Math.abs(height(world, 2.9, 0) - 0.5) < 1e-6, 'and across');

  [
    { obstacles: [{ ...turned, max: { ...turned.max, y: 0.8 } }] },
    { obstacles: [] },
    { obstacles: [turned, { ...wall, id: 'other' }] },
    {
      obstacles: [turned],
      pallets: [cube({ x: 1.5, y: 0.075, z: 1 }, 0.075)],
    },
  ].forEach((change) => {
    assert.equal(take({ world, solids: { ...solids, ...change } }), false);
  });
});

test('the arm touches pallets and belts as it touches obstacles', () => {
  const box = cube(forward(HOME), 0.1);
  const touched = (solids: Solids) => {
    return touches({ world: home(solids), target: null }).length > 0;
  };

  assert.equal(touched(NOTHING), false);
  assert.equal(
    touched({ ...NOTHING, obstacles: [{ ...box, shape: 'block' }] }),
    true
  );
  assert.equal(touched({ ...NOTHING, pallets: [box] }), true);
  assert.equal(touched({ ...NOTHING, belts: [box] }), true);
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

test('a case the new world keeps goes on from where the old one had it, at the same speed (D183)', () => {
  const falling = { x: 1.5, y: 0.6, z: 0.5 };
  const solids = { ...NOTHING, cases: [kase('falling', falling, 0.15)] };
  const world = home(solids);

  Array.from({ length: 50 }).forEach(() => {
    mujoco.mj_step(world.model, world.data);
  });
  // A step leaves the bodies' places where they were before it; this brings them up to the state it ended in.
  mujoco.mj_forward(world.model, world.data);

  const at = centre(world, 'falling');
  const moving = speed(world, 'falling');
  const again = build({ solids, from: world, kept: ['falling'] });

  assert.ok(apart(at, falling) > 0.01, 'it has fallen a little');
  assert.ok(apart(centre(again, 'falling'), at) < 1e-9);
  assert.deepEqual(speed(again, 'falling'), moving);
});

test('a case that arrives wakes a parked body that falls as a built one does, and one that leaves is parked off the floor, held up (D184)', () => {
  const falling = kase('falling', { x: 1.5, y: 0.6, z: 0.5 }, 0.15);
  const world = home(NOTHING);
  const { model } = world;

  assert.equal(world.parked.length, 8);
  assert.ok(take({ world, solids: { ...NOTHING, cases: [falling] } }));
  assert.equal(world.model, model, 'nothing built');

  const built = home({ ...NOTHING, cases: [falling] });

  [world, built].forEach(wait);
  assert.ok(apart(centre(world, 'falling'), centre(built, 'falling')) < 1e-6);

  assert.ok(take({ world, solids: NOTHING }));

  const { body } = world.parked.at(-1)!;
  const shelved = () => {
    return Array.from<number>(world.data.xpos.subarray(body * 3, body * 3 + 3));
  };
  const before = shelved();

  wait(world);
  assert.ok(before[2] > 0.5 && Math.abs(before[0]) > 100, 'off the floor');
  assert.deepEqual(shelved(), before, 'held there');
});

test('a world keeps a pool of case bodies, as many as it had and a power of two, built again only when it runs out (D184)', () => {
  const cases = (count: number) => {
    return Array.from({ length: count }, (_unused, index) => {
      return kase(`case-${index}`, { x: 10 + index, y: 0.2, z: 0 }, 0.2);
    });
  };
  const world = build({ solids: { ...NOTHING, cases: cases(3) }, from: null });

  assert.equal(world.cases.size + world.parked.length, 8);
  assert.ok(take({ world, solids: { ...NOTHING, cases: cases(8) } }));
  assert.equal(
    take({ world, solids: { ...NOTHING, cases: cases(9) } }),
    false,
    'none left'
  );

  const again = build({ solids: { ...NOTHING, cases: cases(9) }, from: world });

  assert.equal(again.cases.size + again.parked.length, 16);
  assert.equal(
    build({ solids: NOTHING, from: again }).parked.length,
    16,
    'never fewer'
  );
});

test("the planner's worlds stand a case they hold at its record, and the arm's leaves it where its physics has it (D184)", () => {
  const resting = { x: 10, y: 0.2, z: 0 };
  const moved = { x: 10.5, y: 0.2, z: 0 };
  const solids = { ...NOTHING, cases: [kase('one', resting, 0.2)] };
  const next = { ...NOTHING, cases: [kase('one', moved, 0.2)] };
  const live = build({ solids, from: null });
  const planner = build({ solids, from: null });

  [live, planner].forEach((world) => {
    mujoco.mj_forward(world.model, world.data);
  });
  assert.ok(take({ world: live, solids: next }));
  assert.ok(take({ world: planner, solids: next, placed: true }));
  assert.ok(apart(centre(live, 'one'), resting) < 1e-9);
  assert.ok(apart(centre(planner, 'one'), moved) < 1e-9);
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
  const touched = (solids: Solids, target: string | null, held: boolean) => {
    const world = home(solids);

    if (held) {
      grip({ world, id: 'taken' });
    }

    return touches({ world, target }).length > 0;
  };
  const pile = { ...NOTHING, cases: [taken, kase('pile', below, 0.15)] };
  const obstacle = {
    ...NOTHING,
    cases: [taken],
    obstacles: [{ ...cube(below, 0.15), shape: 'block' as const }],
  };

  assert.equal(touched({ ...NOTHING, cases: [taken] }, 'taken', false), false);
  assert.equal(touched({ ...NOTHING, cases: [taken] }, null, false), true);
  assert.equal(touched(pile, 'taken', true), false);
  assert.equal(touched(pile, null, true), true);
  assert.equal(touched(obstacle, 'taken', true), true);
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

/** A case of `size` at `at`, turned `angle` radians about `axis`, as another world says it stands. */
const said = (
  id: string,
  size: Placement['size'],
  at: Placement['at'],
  axis = { x: 0, y: 1, z: 0 },
  angle = 0
): Placement => {
  const sin = Math.sin(angle / 2);

  return {
    id,
    size,
    at,
    quaternion: {
      x: axis.x * sin,
      y: axis.y * sin,
      z: axis.z * sin,
      w: Math.cos(angle / 2),
    },
  };
};

/** Where spare `index` of `world` stands, in the arm's frame, and its sizes along its own axes. */
const spare = ({ model, data, spares }: World, index: number) => {
  const { geom, mocap } = spares[index];
  const [z, x, y] = data.mocap_pos.subarray(mocap * 3, mocap * 3 + 3);
  const [hz, hx, hy] = model.geom_size.subarray(geom * 3, geom * 3 + 3);

  return { at: { x, y, z }, size: [hx * 2, hy * 2, hz * 2] };
};

test('cases other worlds hold stand on spares sized to each, and a spare no case is on goes back where it waits (D178)', () => {
  const world = build({ solids: NOTHING, from: null, spares: 2 });
  const one = said('one', [0.5, 0.3, 0.4], { x: 2, y: 0.15, z: 1 });
  const two = said('two', [0.6, 0.35, 0.4], { x: 2, y: 0.5, z: -1 });

  assert.ok(show({ world, cases: [one, two] }));
  assert.deepEqual(spare(world, 0).at, one.at);
  assert.deepEqual(
    spare(world, 1).size.map((each) => {
      return Number(each.toFixed(6));
    }),
    two.size
  );

  assert.ok(show({ world, cases: [two] }));
  assert.deepEqual(world.shown, new Map([['two', 1]]));
  assert.deepEqual(spare(world, 0).at, {
    x: park(0)[1],
    y: park(0)[2],
    z: park(0)[0],
  });

  assert.equal(
    show({ world, cases: [one, two, said('three', [0.4, 0.3, 0.3], one.at)] }),
    false,
    'two spares show no more than two cases'
  );
});

test('people walking near the arm stand on walker bodies, carried along their velocity each step, named as obstacles while someone is on them; a body nobody is on goes back where it waits (D188)', () => {
  const world = build({ solids: NOTHING, from: null, spares: 1, walkers: 2 });
  const at = (index: number) => {
    const { mocap } = world.walkers[index];
    const [z, x, y] = world.data.mocap_pos.subarray(mocap * 3, mocap * 3 + 3);

    return { x, y, z };
  };
  const one = {
    id: 'w1',
    at: { x: 2, z: 1 },
    height: 1.75,
    velocity: { x: 0.5, z: 0 },
  };
  const two = {
    id: 'w2',
    at: { x: -2, z: 1 },
    height: 1.4,
    velocity: { x: 0, z: 0 },
  };

  assert.ok(walk({ world, walkers: [one, two] }));
  assert.deepEqual(at(0), { x: 2, y: 0.875, z: 1 });
  assert.equal(world.obstacles.get(world.walkers[0].geom), 'w1');

  for (let step = 0; step < 100; step += 1) {
    stride(world);
  }

  assert.ok(Math.abs(at(0).x - 2.1) < 1e-9, 'a tenth of a metre in 0.2 s');
  assert.deepEqual(at(1), { x: -2, y: 0.7, z: 1 }, 'standing, it stays');

  assert.ok(walk({ world, walkers: [two] }));
  assert.deepEqual(at(0), {
    x: park(1)[1],
    y: park(1)[2],
    z: park(1)[0],
  });
  assert.equal(world.obstacles.has(world.walkers[0].geom), false);
  assert.equal(
    walk({ world, walkers: [one, two, { ...one, id: 'w3' }] }),
    false,
    'two bodies stand no more than two people'
  );
});

test('a world shows no case on a spare that it has as a body of its own, as one its arm just took', () => {
  const world = build({
    solids: {
      ...NOTHING,
      cases: [kase('mine', { x: 1.5, y: 0.2, z: 0 }, 0.2)],
    },
    from: null,
    spares: 1,
  });

  assert.ok(
    show({
      world,
      cases: [said('mine', [0.4, 0.4, 0.4], { x: 1.5, y: 0.2, z: 0 })],
    })
  );
  assert.equal(world.shown.size, 0);
});

test('a case falling on a spare grown to a larger case rests on top of it', () => {
  const world = build({
    solids: {
      ...NOTHING,
      cases: [kase('falling', { x: 3, y: 1.2, z: 0 }, 0.1)],
    },
    from: null,
    spares: 1,
  });

  show({
    world,
    cases: [said('below', [0.6, 0.8, 0.6], { x: 3, y: 0.4, z: 0 })],
  });
  wait(world);

  assert.ok(Math.abs(centre(world, 'falling').y - 0.9) < 0.01);
});

test("a world's cases stand where it says, along its own axes, with how each is turned", () => {
  const world = build({
    solids: {
      ...NOTHING,
      cases: [
        { ...kase('flat', { x: 2, y: 0.15, z: 0 }, 0.15), yaw: Math.PI / 6 },
      ],
    },
    from: null,
  });
  const [flat] = placements(world);

  assert.equal(flat.id, 'flat');
  assert.ok(apart(flat.at, { x: 2, y: 0.15, z: 0 }) < 1e-9);
  assert.ok(Math.abs(flat.quaternion.y - Math.sin(Math.PI / 12)) < 1e-9);
});

test('a case lying flat on any face is the level box of its sizes, its height the one standing up; one propped on an edge is the box round it', () => {
  const size: Placement['size'] = [0.6, 0.3, 0.4];
  const upright = level(
    said('c', size, { x: 0, y: 0.15, z: 0 }, { x: 0, y: 1, z: 0 }, Math.PI / 2)
  );
  const tipped = level(
    said('c', size, { x: 0, y: 0.3, z: 0 }, { x: 0, y: 0, z: 1 }, Math.PI / 2)
  );
  const propped = level(
    said('c', size, { x: 0, y: 0.4, z: 0 }, { x: 0, y: 0, z: 1 }, Math.PI / 4)
  );
  const extent = ({ min, max }: Box) => {
    return [max.x - min.x, max.y - min.y, max.z - min.z].map((each) => {
      return Number(each.toFixed(6));
    });
  };

  assert.deepEqual(extent(upright), [0.6, 0.3, 0.4]);
  assert.ok(Math.abs(upright.yaw! - Math.PI / 2) < 1e-9);
  assert.deepEqual(extent(tipped), [0.3, 0.6, 0.4]);
  assert.equal(propped.yaw, 0);
  assert.ok(Math.abs(extent(propped)[1] - 0.9 * Math.SQRT1_2) < 1e-6);
});

test('a walker body is sized to the person on it, taller and wider with their height, and again when it changes (D188)', () => {
  const world = build({ solids: NOTHING, from: null, spares: 0, walkers: 1 });
  const seen = [0, 1, 2, 3, 4, 5].map((group) => {
    return Number(group === GROUPS.walkers);
  });
  const geom = new mujoco.IntBuffer(1);
  // MuJoCo is z up: a ray along the arm's x, `up` off the floor and `aside` along its z.
  const ray = (up: number, aside: number) => {
    mujoco.mj_forward(world.model, world.data);

    return mujoco.mj_ray(
      world.model,
      world.data,
      [aside, 0, up],
      [0, 1, 0],
      seen,
      true,
      -1,
      geom,
      null
    );
  };
  const person = (height: number) => {
    return {
      id: 'w1',
      at: { x: 2, z: 0 },
      height,
      velocity: { x: 0, z: 0 },
    };
  };

  assert.ok(walk({ world, walkers: [person(2)] }));
  assert.ok(ray(1.9, 0) > 0, 'a 2 m walker meets a ray at 1.9 m');
  assert.ok(ray(0.5, 0.25) > 0, 'and one 0.25 m to the side');

  assert.ok(walk({ world, walkers: [person(1.4)] }));
  assert.equal(ray(1.6, 0), -1, 'a 1.4 m walker misses a ray at 1.6 m');
  assert.equal(ray(0.5, 0.25), -1, 'and one 0.25 m to the side');
  assert.ok(ray(1.3, 0) > 0, 'but meets one at 1.3 m');
});

test('a saved world, made again, steps on exactly as the one it came from, with the changes made to its model since it was built (D190)', () => {
  const world = build({
    solids: { ...NOTHING, cases: [kase('a', { x: 0.6, y: 0.8, z: 0.2 }, 0.1)] },
    from: null,
    walkers: 1,
  });

  walk({
    world,
    walkers: [
      { id: 'w1', at: { x: 2, z: 0 }, height: 1.4, velocity: { x: 0.5, z: 0 } },
    ],
  });
  world.data.ctrl.set([0.4, -0.3]);
  Array.from({ length: 100 }).forEach(() => {
    mujoco.mj_step(world.model, world.data);
  });

  const again = restore(structuredClone(save(world)));

  wait(world);
  wait(again);

  assert.deepEqual([...again.data.qpos], [...world.data.qpos]);
  assert.deepEqual([...again.data.qvel], [...world.data.qvel]);
  assert.deepEqual([...again.model.geom_size], [...world.model.geom_size]);
  assert.deepEqual([...again.walking.keys()], ['w1']);
  assert.notEqual(again.cases, world.cases);
});
