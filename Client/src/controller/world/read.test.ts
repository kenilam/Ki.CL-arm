import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Box, Solids } from 'arm/protocol';
import { RANGE } from 'arm/controller/constants';
import * as arm from 'arm/model/arm';
import { forward, HOME, solve } from 'arm/model/kinematics';
import * as physics from 'arm/physics';
import { POINTS } from 'arm/physics/heights';
import * as policy from 'arm/policy';

import { read } from './read';

await physics.load();

const NOTHING: Solids = { obstacles: [], pallets: [], belts: [], cases: [] };

/** A world with `solids` round the arm, the arm placed at `joints`. */
const posed = (solids: Solids, joints = HOME) => {
  const world = physics.build({ solids, from: null });

  physics.place({ world, joints });

  return world;
};

/** A box from `min` to `max`, in the arm's frame. */
const box = (
  id: string,
  min: [number, number, number],
  max: [number, number, number]
): Box => {
  return {
    id,
    min: { x: min[0], y: min[1], z: min[2] },
    max: { x: max[0], y: max[1], z: max[2] },
  };
};

const CASE = { ...box('c1', [-0.2, 0, 1.2], [0.2, 0.3, 1.6]), mass: 5 };

/** The heights, to the micrometre, under the rays that stand inside `area`, in the arm's frame; MuJoCo's x and y are the arm's z and x. */
const under = (
  heights: number[],
  area: { x: [number, number]; z: [number, number] }
) => {
  return POINTS.flatMap(([z, x], ray) => {
    return x > area.x[0] && x < area.x[1] && z > area.z[0] && z < area.z[1]
      ? [Math.round(heights[ray] * 1e6) / 1e6]
      : [];
  });
};

/** The joints that put the pad on the case's top, pressed in by `depth`. */
const pressing = (depth: number) => {
  const joints = solve({ x: 0, y: CASE.max.y - depth, z: 1.4 }, 0, 0);

  assert.ok(joints, 'the arm reaches the case');

  return joints;
};

test('the pad is read where the joints put it', () => {
  const world = posed(NOTHING);
  const { joints, pad } = read({ world, vacuum: 0, goal: null });
  const expected = forward(arm.joints({ values: joints, grip: 0 }));

  (['x', 'y', 'z'] as const).forEach((axis) => {
    assert.ok(Math.abs(pad.at[axis] - expected[axis]) < 1e-9, axis);
  });
});

test('the height rays cover the disc the pad can reach hand down, start above anything the pad reaches, and leave the arm out (D272, D280)', () => {
  const pallet = box('p1', [-0.4, 0, 0.9], [0.4, 0.15, 1.9]);
  const { heights } = read({
    world: posed({ ...NOTHING, pallets: [pallet] }),
    vacuum: 0,
    goal: null,
  });

  assert.equal(heights.length, POINTS.length);
  assert.ok(
    POINTS.length > 1700 && POINTS.length < 1750,
    `${POINTS.length} rays`
  );
  assert.ok(
    policy.NUMBERS.heights.start > 3.5 && policy.NUMBERS.heights.scale < 2.5
  );
  assert.deepEqual(
    new Set(under(heights, { x: [-0.4, 0.4], z: [0.9, 1.9] })),
    new Set([0.15])
  );
  assert.ok(
    Math.abs(Math.max(...heights) - 0.15) < 1e-9,
    'nothing of the arm at home is read'
  );
});

test('a case the pad holds is left out of the heights until it is let go (D268)', () => {
  const world = posed({ ...NOTHING, cases: [CASE] }, pressing(0));
  const area = {
    x: [-0.2, 0.2] as [number, number],
    z: [1.2, 1.6] as [number, number],
  };
  const top = () => {
    return new Set(under(read({ world, vacuum: 1, goal: 'c1' }).heights, area));
  };

  assert.deepEqual(top(), new Set([0.3]));
  physics.grip({ world, id: 'c1' });
  assert.equal(read({ world, vacuum: 1, goal: 'c1' }).holding, 'c1');
  assert.deepEqual(top(), new Set([0]));
  physics.release({ world, id: 'c1' });
  assert.deepEqual(top(), new Set([0.3]));
});

test('each contact names what each side is, the goal case apart from the pile (D282)', () => {
  const world = posed({ ...NOTHING, cases: [CASE] }, pressing(0.005));
  const kinds = (goal: string | null) => {
    return read({ world, vacuum: 0, goal }).contacts.map((pair) => {
      return pair
        .map(({ kind }) => {
          return kind;
        })
        .toSorted()
        .join(' ');
    });
  };

  assert.ok(kinds('c1').includes('goal pad'), kinds('c1').join(', '));
  assert.ok(kinds(null).includes('pad pile'), kinds(null).join(', '));
});

test('a sensor ray that meets nothing reads as far as the sensor sees', () => {
  const { sensors } = read({ world: posed(NOTHING), vacuum: 0, goal: null });

  assert.equal(sensors.length, arm.MODEL.sensors.length);
  sensors.forEach(({ distances, seen }) => {
    assert.equal(distances.length, 25);
    assert.deepEqual(new Set(distances), new Set([RANGE]));
    assert.deepEqual(seen, []);
  });
});

test("the policy's pressing reads the pad on its case where the world has it, and not 2 cm above (D286)", () => {
  const on = (depth: number) => {
    const { pad, goal } = read({
      world: posed({ ...NOTHING, cases: [CASE] }, pressing(depth)),
      vacuum: 0,
      goal: 'c1',
    });

    return policy.pressing({ pad, goal: goal! });
  };

  assert.equal(on(0), true);
  assert.equal(on(-0.02), false);
});

test("the pad read at the rest pose is the policy's rest pose, which the judge ends a rest goal at, a half turn of roll the same (D295)", () => {
  const resting = (joints = HOME) => {
    const { pad } = read({
      world: posed(NOTHING, joints),
      vacuum: 0,
      goal: null,
    });

    return policy.judge({
      reading: { pad, holding: null, goal: null, contacts: [], sensors: [] },
      goal: { stage: 'rest', case: null, spot: null, known: [] },
      open: false,
      event: null,
      judged: { ...policy.BEGIN, last: { pad, goal: null } },
    }).verdict;
  };

  assert.equal(resting(), 'done');
  assert.equal(resting({ ...HOME, roll: HOME.roll + Math.PI }), 'done');
  assert.equal(resting({ ...HOME, shoulder: HOME.shoulder + 0.02 }), null);
});
