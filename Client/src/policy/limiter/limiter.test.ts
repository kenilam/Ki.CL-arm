import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as arm from 'arm/model/arm';
import { forward, HOME } from 'arm/model/kinematics';
import { JOINTS } from 'arm/policy/joints';

import { limit } from '.';

const REST = arm.values(HOME);
const STILL = [0, 0, 0, 0, 0];
const SECONDS = 0.032;

/** A tick from rest at `REST`, the joints where their targets are. */
const asked = (
  action: number[],
  given: Partial<Parameters<typeof limit>[0]> = {}
) => {
  return limit({
    action,
    target: REST,
    change: STILL,
    joints: REST,
    slow: false,
    ...given,
  });
};

test('a still policy holds every joint where it is, and nothing is cut (D273)', () => {
  assert.deepEqual(asked(STILL), { target: REST, change: STILL, cut: false });
});

test("a number of 1 adds the joint's acceleration cap to its speed, 6 rad/s² for the shoulder, and cuts nothing (D377)", () => {
  const { change, cut } = asked([0, 1, 0, 0, 0]);

  assert.ok(Math.abs(change[1] - 6 * SECONDS ** 2) < 1e-12);
  assert.equal(cut, false);
});

test('a number of 0 keeps the speed the joint had (D377)', () => {
  const moving = [0, 0, 0, 0, 0.01];
  const { change, cut } = asked(STILL, { change: moving });

  change.forEach((value, index) => {
    assert.ok(Math.abs(value - moving[index]) < 1e-12, `joint ${index}`);
  });
  assert.equal(cut, false);
});

test('a joint pushed past its top speed is held to it, and that counts as a cut (D381)', () => {
  const { move } = JOINTS[4];
  const { change, cut } = asked([0, 0, 0, 0, 1], {
    change: STILL.with(4, move),
  });

  assert.equal(change[4], move);
  assert.equal(cut, true);
});

test('a joint sent at its limit at top speed stops before it, and never jolts (D273)', () => {
  let target = [...REST];
  let change = [...STILL];
  const speeds: number[] = [];

  for (let tick = 0; tick < 200; tick += 1) {
    ({ target, change } = asked([0, 0, 1, 0, 0], {
      target,
      change,
      joints: target,
    }));
    speeds.push(change[2] / SECONDS);
  }

  assert.ok(target[2] <= 3.3, `elbow at ${target[2]}`);
  assert.ok(3.3 - target[2] < 1e-3, `elbow stopped ${3.3 - target[2]} short`);
  speeds.slice(1).forEach((speed, tick) => {
    assert.ok(
      Math.abs(speed - speeds[tick]) <= 6 * SECONDS + 1e-9,
      `tick ${tick}`
    );
  });
});

test('the whole step shrinks to keep the pad at 1.2 m/s, or 0.25 after a stop (D273)', () => {
  const fast = [0, 0.05, 0.05, 0, 0];

  [
    { slow: false, top: 1.2 },
    { slow: true, top: 0.25 },
  ].forEach(({ slow, top }) => {
    const { target, cut } = asked([0, 1, 1, 0, 0], { change: fast, slow });
    const [from, to] = [REST, target].map((values) => {
      return forward(arm.joints({ values, grip: 0 }));
    });
    const speed =
      Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z) / SECONDS;

    assert.ok(Math.abs(speed - top) < 1e-3 * top, `${speed} m/s`);
    assert.ok(
      Math.abs(target[1] - REST[1] - (target[2] - REST[2])) < 1e-12,
      'the step keeps its direction'
    );
    assert.equal(cut, true);
  });
});

test('a blocked joint keeps its target within two ticks of its top move of where it stands (D290, D291)', () => {
  let target = [...REST];
  let change = [...STILL];

  for (let tick = 0; tick < 40; tick += 1) {
    ({ target, change } = asked([0, 0, 0, 1, 0], { target, change }));
  }

  assert.ok(
    Math.abs(target[3] - REST[3] - 2 * 2 * SECONDS) < 1e-12,
    `wrist ${target[3] - REST[3]} ahead`
  );
  assert.equal(change[3], 0);
});
