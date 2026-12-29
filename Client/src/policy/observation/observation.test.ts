import assert from 'node:assert/strict';
import { test } from 'node:test';

import { read } from 'arm/controller/world/read';
import { HOME } from 'arm/model/kinematics';
import * as physics from 'arm/physics';
import { JOINTS } from 'arm/policy/joints';
import { yawed } from 'arm/policy/judge/turns';
import { NUMBERS } from 'arm/policy/numbers';
import type { Placement } from 'arm/protocol';

import { type Given, heading, observe, rays } from '.';

await physics.load();

/** The arm at rest as a world reads it, going back to rest, its last action still. */
const resting = () => {
  const world = physics.build({
    solids: { obstacles: [], pallets: [], belts: [], cases: [] },
    from: null,
  });

  physics.place({ world, joints: HOME });

  const reading = read({ world, vacuum: 0, goal: null });

  physics.free(world);

  const given: Given = {
    reading,
    goal: { stage: 'rest', spot: null },
    slow: false,
    last: { change: [0, 0, 0, 0, 0], vacuum: 0 },
  };

  return { reading, given };
};

const { reading: READ, given: REST } = resting();

/** Whether `actual` is `expected`, number by number, within a trillionth. */
const close = (actual: number[], expected: number[]) => {
  assert.equal(actual.length, expected.length);
  actual.forEach((value, index) => {
    assert.ok(
      Math.abs(value - expected[index]) < 1e-9,
      `${actual} is not ${expected}`
    );
  });
};

const CASE: Placement = {
  id: 'c1',
  size: [0.56, 0.3, 0.28],
  at: { x: 0.2, y: 0.3, z: 1.5 },
  quaternion: yawed(0.4),
};

test('the observation reads 50 numbers for the arm model, then 200 distances and a height a ray (D268)', () => {
  assert.equal(observe(REST).length, 50);
  assert.equal(rays(READ).length, 200 + READ.heights.length);
});

test('at rest the pad faces along its rest pose, and the rest pose is where it stands, turned nowhere against it (D298)', () => {
  const numbers = observe(REST);

  close(numbers.slice(15, 17), [0, 1]);
  close(numbers.slice(26, 29), [0, 0, 1]);
  numbers.slice(42, 45).forEach((offset) => {
    assert.ok(Math.abs(offset) < 1e-9);
  });
  close(numbers.slice(45, 47), [0, 1]);
});

test('a limited joint reads −1 at its lower limit and 1 at its upper, a continuous one a sine and cosine', () => {
  const at = (joints: number[]) => {
    return observe({ ...REST, reading: { ...REST.reading, joints } }).slice(
      0,
      7
    );
  };
  const [, shoulder, elbow, wrist] = JOINTS;

  close(
    at([0, shoulder.lower, elbow.lower, wrist.lower, Math.PI / 2]),
    [0, 1, -1, -1, -1, 1, 0]
  );
  close(
    at([Math.PI, shoulder.upper, elbow.upper, wrist.upper, 0]),
    [0, -1, 1, 1, 1, 0, 1]
  );
});

test('a case turned a half turn reads the same, and a missing case or spot reads as zeros (D298, D300)', () => {
  const carrying = (box: Placement | null, spot: Given['goal']['spot']) => {
    return observe({
      ...REST,
      reading: { ...REST.reading, goal: box },
      goal: { stage: 'carrying', spot },
    }).slice(29, 42);
  };
  const spot = { at: { x: 1, y: 0.2, z: 1 }, size: CASE.size, yaw: 0.4 };
  const once = carrying(CASE, spot);
  const half = carrying(
    { ...CASE, quaternion: yawed(0.4 + Math.PI) },
    { ...spot, yaw: 0.4 + Math.PI }
  );

  once.forEach((value, index) => {
    assert.ok(Math.abs(value - half[index]) < 1e-12);
  });
  close(once.slice(3, 5), [Math.sin(0.8), Math.cos(0.8)]);
  close(
    once.slice(5, 8).map((value) => {
      return value * NUMBERS.observation.size;
    }),
    CASE.size
  );
  assert.deepEqual(carrying(null, null), Array(13).fill(0));
});

test('the case reads how far it is from its spot over 5 cm, held to −1..1, and zeros without a case or a spot (D384)', () => {
  const left = (box: Placement | null, spot: Given['goal']['spot']) => {
    return observe({
      ...REST,
      reading: { ...REST.reading, goal: box },
      goal: { stage: 'carrying', spot },
    }).slice(47);
  };
  const spot = {
    at: { x: CASE.at.x + 0.01, y: CASE.at.y - 0.2, z: CASE.at.z - 0.025 },
    size: CASE.size,
    yaw: 0.4,
  };

  close(left(CASE, spot), [0.2, -1, -0.5]);
  assert.deepEqual(left(CASE, null), [0, 0, 0]);
  assert.deepEqual(left(null, spot), [0, 0, 0]);
});

test('a direction pointing straight up or down has no heading, and one laid flat turns as the yaw of a case does', () => {
  assert.equal(heading({ x: 0, y: 1, z: 1e-4 }), 0);
  assert.ok(
    Math.abs(heading({ x: Math.cos(0.4), y: 0.5, z: -Math.sin(0.4) }) - 0.4) <
      1e-12
  );
});

test('the slow cap reads 1 while it is on, after whether the arm holds a case (D368)', () => {
  assert.deepEqual(
    [false, true].map((slow) => {
      return observe({ ...REST, slow })[19];
    }),
    [0, 1]
  );
});
