import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

// Protocol
import type { Instruction, Plan, Point, Report } from 'arm/protocol';

// Partials
import { create } from './controller';

// Constants
import * as arm from 'arm/model/arm';
import { forward, REST } from 'arm/model/kinematics';
import { TICK } from 'arm/physics/constants';

import * as physics from 'arm/physics';
import type { Network } from 'arm/policy';

await physics.load();

const ARM = 'arm-1';

/** A plan for the test arm, revision and holding by default the first one. */
const planned = (
  instructions: Instruction[],
  over: Partial<Plan> = {}
): Plan => {
  return {
    arm: ARM,
    revision: 1,
    holding: null,
    known: [],
    instructions,
    ...over,
  };
};

const move = (at: Point, facing = 0): Instruction => {
  return {
    do: 'move',
    to: { at, facing },
    ease: 'swing',
  };
};

/** Ticks until the arm stops running, and a held arm has said why, or `seconds` pass, collecting every report. */
const run = (
  controller: ReturnType<typeof create>,
  seconds = 10,
  between: (at: number) => void = () => {}
) => {
  const reports: Report[] = [];

  for (let at = 0; at < seconds; at += TICK) {
    controller.tick();
    between(at);
    reports.push(...controller.drain());

    const { state } = controller.telemetry();

    if (
      state !== 'running' &&
      (state !== 'held' ||
        reports.some(({ type }) => {
          return type === 'held';
        }))
    ) {
      break;
    }
  }

  return reports;
};

/** A case standing on the floor in the arm's world, and the move that brings the pad down onto its top. */
const onCase = (controller: ReturnType<typeof create>, id = 'c1') => {
  const half = 0.15;
  const at = { x: 1.2, z: 0.4 };

  controller.solids({
    obstacles: [],
    pallets: [],
    belts: [],
    cases: [
      {
        id,
        mass: 5,
        min: { x: at.x - half, y: 0, z: at.z - half },
        max: { x: at.x + half, y: 2 * half, z: at.z + half },
      },
    ],
  });

  return {
    do: 'move',
    to: { at: { ...at, y: 2 * half }, facing: 0 },
    ease: 'arrive',
  } satisfies Instruction;
};

const kinds = (reports: Report[]) => {
  return reports.map(({ type }) => {
    return type;
  });
};

const far = (a: { x: number; y: number; z: number }, b: typeof a) => {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
};

describe('a plan', () => {
  test('runs its moves in order and reports each', () => {
    const controller = create({ arm: ARM });
    const target = { x: 0.8, y: 0.9, z: 1.4 };

    controller.command({
      type: 'load',
      arm: ARM,
      plan: planned([move({ x: 0.2, y: 1.8, z: 1 }), move(target)]),
    });

    const reports = run(controller);

    assert.deepEqual(kinds(reports), [
      'loaded',
      'progress',
      'progress',
      'done',
    ]);
    assert.ok(far(controller.telemetry().pad.at, target) < 0.01);
    assert.equal(controller.telemetry().state, 'idle');
  });

  test('is refused when stale, misaddressed or wrong about the pad', () => {
    const controller = create({ arm: ARM });

    controller.command({ type: 'load', arm: ARM, plan: planned([]) });
    controller.command({
      type: 'load',
      arm: ARM,
      plan: planned([], { revision: 1 }),
    });
    controller.command({
      type: 'load',
      arm: ARM,
      plan: planned([], { revision: 2, arm: 'arm-2' }),
    });
    controller.command({
      type: 'load',
      arm: ARM,
      plan: planned([], { revision: 3, holding: 'c1' }),
    });

    const rejected = controller.drain().filter(({ type }) => {
      return type === 'rejected';
    });

    assert.equal(rejected.length, 3);
  });

  test('takes no case the pad does not press on: the vacuum goes off and the arm holds (D176)', () => {
    const controller = create({ arm: ARM });

    controller.command({
      type: 'load',
      arm: ARM,
      plan: planned([{ do: 'pick', case: 'c1' }]),
    });

    const held = run(controller).find((report) => {
      return report.type === 'held';
    });

    assert.deepEqual(held && 'seen' in held ? held.seen : null, ['missed']);
    assert.equal(controller.telemetry().holding, null);
    assert.equal(controller.telemetry().joints.grip, 0);
  });

  test('picks and places, and the arm remembers what it holds', () => {
    const controller = create({ arm: ARM });

    controller.command({
      type: 'load',
      arm: ARM,
      plan: planned([
        onCase(controller),
        { do: 'pick', case: 'c1' },
        { do: 'wait', seconds: 0.1 },
      ]),
    });
    run(controller);
    assert.equal(controller.telemetry().holding, 'c1');

    controller.command({
      type: 'load',
      arm: ARM,
      plan: planned([{ do: 'place', case: 'c1' }], {
        revision: 2,
        holding: 'c1',
      }),
    });
    run(controller);
    assert.equal(controller.telemetry().holding, null);
  });
});

describe('a newer plan', () => {
  test('retargets a move under way', () => {
    const controller = create({ arm: ARM });
    const first = { x: 1.2, y: 1.2, z: 1.2 };
    const second = { x: -0.8, y: 1.4, z: 1.4 };

    controller.command({
      type: 'load',
      arm: ARM,
      plan: planned([move(first)]),
    });
    controller.drain();
    run(controller, 0.3);
    controller.command({
      type: 'load',
      arm: ARM,
      plan: planned([move(second)], { revision: 2 }),
    });

    const reports = run(controller);

    assert.ok(far(controller.telemetry().pad.at, second) < 0.01);
    assert.equal(
      reports.filter(({ type }) => {
        return type === 'done';
      }).length,
      1
    );
    assert.equal(controller.telemetry().revision, 2);
  });

  test('a plan kept back through a grip is checked again after it', () => {
    const controller = create({ arm: ARM });

    controller.command({
      type: 'load',
      arm: ARM,
      plan: planned([
        onCase(controller),
        { do: 'pick', case: 'c1' },
        {
          do: 'move',
          to: { at: { x: 1.2, y: 1, z: 0.4 }, facing: 0 },
          ease: 'leave',
        },
      ]),
    });

    // Into the grip: the move down is done, and the pick under way.
    for (let down = false, at = 0; at < 0.05; at += down ? TICK : 0) {
      controller.tick();
      down ||= controller.drain().some((report) => {
        return report.type === 'progress';
      });
    }

    controller.command({
      type: 'load',
      arm: ARM,
      plan: planned([{ do: 'wait', seconds: 0.01 }], {
        revision: 2,
        holding: null,
      }),
    });

    const reports = run(controller);

    // The grip took c1, which the plan kept back did not allow for: it is refused, and the arm finishes its own.
    assert.equal(controller.telemetry().holding, 'c1');
    assert.deepEqual(kinds(reports), [
      'progress',
      'rejected',
      'progress',
      'done',
    ]);
  });
});

describe('the sensors', () => {
  test('hold the arm at a box the plan did not know, until a plan knows it', () => {
    const controller = create({ arm: ARM });
    const beam = {
      id: 'beam',
      min: { x: -0.2, y: 1.3, z: 1.9 },
      max: { x: 0.2, y: 1.5, z: 2.1 },
    };

    controller.solids({
      obstacles: [{ ...beam, shape: 'block' }],
      pallets: [],
      belts: [],
      cases: [],
    });
    controller.command({
      type: 'load',
      arm: ARM,
      plan: planned([move({ x: 0, y: 1.4, z: 2.4 })]),
    });

    const held = run(controller).find((report) => {
      return report.type === 'held';
    });

    assert.ok(held);
    assert.deepEqual(held.seen, ['beam']);
    assert.equal(controller.telemetry().state, 'held');
    assert.ok(far(controller.telemetry().pad.at, beam.min) > 0.05);

    controller.command({
      type: 'load',
      arm: ARM,
      plan: planned([move({ x: 0, y: 1.9, z: 1 })], {
        revision: 2,
        known: ['beam'],
      }),
    });

    assert.deepEqual(kinds(run(controller)), ['loaded', 'progress', 'done']);
  });
  test('keep the arm held once the box it saw is taken away, until a new plan comes (D176)', () => {
    const controller = create({ arm: ARM });
    const beam = {
      id: 'beam',
      min: { x: -0.2, y: 1.3, z: 1.9 },
      max: { x: 0.2, y: 1.5, z: 2.1 },
    };

    controller.solids({
      obstacles: [{ ...beam, shape: 'block' }],
      pallets: [],
      belts: [],
      cases: [],
    });
    controller.command({
      type: 'load',
      arm: ARM,
      plan: planned([move({ x: 0, y: 1.4, z: 2.4 })]),
    });
    run(controller);
    assert.equal(controller.telemetry().state, 'held');

    controller.solids({ obstacles: [], pallets: [], belts: [], cases: [] });
    controller.tick();

    assert.deepEqual(kinds(controller.drain()), []);
    assert.equal(controller.telemetry().state, 'held');
  });

  test('let a contact the plan starts in part as it moves, and hold the arm at a new one (D176)', () => {
    const controller = create({ arm: ARM });
    const pad = controller.telemetry().pad.at;
    const box = {
      id: 'box',
      shape: 'block' as const,
      min: { x: pad.x - 0.1, y: pad.y - 0.1, z: pad.z - 0.1 },
      max: { x: pad.x + 0.1, y: pad.y + 0.1, z: pad.z + 0.1 },
    };

    controller.solids({ obstacles: [box], pallets: [], belts: [], cases: [] });
    controller.command({
      type: 'load',
      arm: ARM,
      plan: planned([move({ ...pad, y: pad.y + 0.4 })], { known: ['box'] }),
    });

    assert.deepEqual(kinds(run(controller)), ['loaded', 'progress', 'done']);

    controller.command({
      type: 'load',
      arm: ARM,
      plan: planned([move(pad)], { revision: 2, known: ['box'] }),
    });

    const held = run(controller).find((report) => {
      return report.type === 'held';
    });

    assert.ok(held, 'a new contact holds the arm');
    assert.deepEqual(held.seen, ['contact', 'box']);
  });
});

describe('the stop', () => {
  test('refuses plans until reset, and keeps hold of the case', () => {
    const controller = create({ arm: ARM });

    controller.command({
      type: 'load',
      arm: ARM,
      plan: planned([onCase(controller), { do: 'pick', case: 'c1' }]),
    });
    run(controller);
    controller.drain();
    controller.command({ type: 'stop', arm: ARM });
    controller.command({
      type: 'load',
      arm: ARM,
      plan: planned([], { revision: 2, holding: 'c1' }),
    });
    controller.command({ type: 'reset', arm: ARM });
    controller.command({
      type: 'load',
      arm: ARM,
      plan: planned([], { revision: 3, holding: 'c1' }),
    });

    assert.deepEqual(kinds(controller.drain()), [
      'stopped',
      'rejected',
      'reset',
      'loaded',
      'done',
    ]);
    assert.equal(controller.telemetry().holding, 'c1');
  });
});

describe('the motors', () => {
  test('are never sent faster than their caps or made to change speed faster than they may', () => {
    const controller = create({ arm: ARM });
    const sent = () => {
      const { target } = controller.telemetry();

      assert.ok(target);

      return target;
    };
    let previous = sent();
    let before = previous;

    controller.command({
      type: 'load',
      arm: ARM,
      plan: planned([move({ x: 1.5, y: 0.3, z: -0.5 }, 1), move(REST)]),
    });

    run(controller, 10, () => {
      const joints = sent();

      for (const name of ['shoulder', 'elbow', 'wrist', 'yaw'] as const) {
        const { velocity: speed, acceleration: accel } = arm.MODEL.joints.find(
          (joint) => {
            return joint.name === name;
          }
        )!.limit!;
        const now = (joints[name] - previous[name]) / TICK;
        const then = (previous[name] - before[name]) / TICK;

        assert.ok(Math.abs(now) <= speed + 1e-6, `${name} at ${now} rad/s`);
        assert.ok(
          Math.abs(now - then) <= accel * TICK + 1e-6,
          `${name} changed by ${now - then}`
        );
      }

      before = previous;
      previous = joints;
    });

    assert.equal(controller.telemetry().state, 'idle');
  });

  test("keep the pad under a move's own speed (D176)", () => {
    // The motors' path is capped; the joints sent and the pad lag it and catch up a little over it.
    const fastest = (speed?: number) => {
      const controller = create({ arm: ARM });
      const pads = () => {
        const { pad, target } = controller.telemetry();

        return [forward(target!), pad.at];
      };
      let previous = pads();
      const top = [0, 0];

      controller.command({
        type: 'load',
        arm: ARM,
        plan: planned([
          { ...move({ x: 1.5, y: 0.6, z: -0.5 }, 1), ...(speed && { speed }) },
        ]),
      });
      run(controller, 20, () => {
        const now = pads();

        now.forEach((at, index) => {
          top[index] = Math.max(top[index], far(at, previous[index]) / TICK);
        });
        previous = now;
      });

      return top;
    };
    const [sent, measured] = fastest(0.25);

    assert.ok(fastest()[0] > 0.5, `${fastest()[0]} m/s at full speed`);
    assert.ok(sent <= 0.25 * 1.1, `${sent} m/s sent`);
    assert.ok(measured <= 0.25 * 1.1, `${measured} m/s at the pad`);
  });
});

describe('the world', () => {
  test('built again, keeps each case where it was unless its record changed, which stands at the new record (D183)', () => {
    const controller = create({ arm: ARM });
    const half = 0.15;
    const record = {
      id: 'case-1',
      mass: 5,
      min: { x: 1.5 - half, y: 0.6 - half, z: 0.5 - half },
      max: { x: 1.5 + half, y: 0.6 + half, z: 0.5 + half },
    };
    const solids = { obstacles: [], pallets: [], belts: [], cases: [record] };

    controller.solids(solids);

    for (let at = 0; at < 1; at += TICK) {
      controller.tick();
    }

    const [landed] = controller.moved();

    assert.ok(landed.at.y < 0.6 - 0.2, 'it fell to the floor');

    controller.solids({
      ...solids,
      obstacles: [
        {
          id: 'block-1',
          shape: 'block',
          min: { x: -2, y: 0, z: -2 },
          max: { x: -1.5, y: 0.5, z: -1.5 },
        },
      ],
    });
    assert.deepEqual(controller.moved(), [], 'it stays on the floor');

    controller.solids({
      ...solids,
      cases: [
        {
          ...record,
          min: { ...record.min, x: record.min.x + 0.5 },
          max: { ...record.max, x: record.max.x + 0.5 },
        },
      ],
    });

    const [placed] = controller.moved();

    assert.ok(far(placed.at, { x: 2, y: 0.6, z: 0.5 }) < 1e-6);
  });
});

/** A policy that gives the same six numbers whatever it reads. */
const constant = (numbers: number[]): Network => {
  return [
    {
      weights: new Float32Array(numbers.length * 1971),
      bias: Float32Array.from(numbers),
      activation: null,
    },
  ];
};

/** Keeps every joint still: the valve open, or shut as the shoulder takes the pad up. */
const TAKES = constant([0, 0, 0, 0, 0, 2]);
const LETS_GO = constant([0, 0.3, 0, 0, 0, -2]);

/** The pad brought down onto `c1` by a path, and by the rules' pick when it's to start `held`; then the goals, with `c1` to stand `off` metres from where it is. */
const given = (
  network: Network,
  { held, off }: { held: boolean; off: number }
) => {
  const controller = create({ arm: ARM, network });
  const down = onCase(controller);
  const { x, y, z } = down.to.at;
  const goal = {
    case: 'c1',
    spot: {
      at: { x: x + off, y: y / 2, z },
      size: [0.3, 0.3, 0.3] as [number, number, number],
      yaw: 0,
    },
  };

  controller.command({
    type: 'load',
    arm: ARM,
    plan: planned([
      down,
      ...(held ? [{ do: 'pick' as const, case: 'c1' }] : []),
      { do: 'wait', seconds: 0.5 },
    ]),
  });
  run(controller);
  controller.command({
    type: 'load',
    arm: ARM,
    plan: planned(
      [
        ...(held ? [] : [{ do: 'take' as const, ...goal }]),
        { do: 'set', ...goal },
      ],
      { revision: 2, holding: held ? 'c1' : null }
    ),
  });

  return { controller, reports: run(controller, 30) };
};

const stop = (reports: Report[]) => {
  const report = reports.find(({ type }) => {
    return type === 'held';
  });

  return report?.type === 'held'
    ? { seen: report.seen, holding: report.holding }
    : null;
};

describe('a goal for the policy (D267)', () => {
  test('its take ends as the valve takes the case, and a job that gets no further is stopped as a stall, the case kept (D368)', () => {
    const { controller, reports } = given(TAKES, { held: false, off: 0.5 });

    assert.ok(kinds(reports).includes('progress'), kinds(reports).join());
    assert.deepEqual(stop(reports), { seen: ['stall'], holding: 'c1' });
    assert.equal(controller.telemetry().holding, 'c1');
  });

  test('is done once the case stands on its spot and the pad is clear', () => {
    const { controller, reports } = given(LETS_GO, { held: true, off: 0 });

    assert.equal(stop(reports), null);
    assert.ok(kinds(reports).includes('done'), kinds(reports).join());
    assert.equal(controller.telemetry().holding, null);
  });

  test('stopped after the case was let go away from its spot, says the pad is empty', () => {
    const { reports } = given(LETS_GO, { held: true, off: 0.5 });

    assert.deepEqual(stop(reports), { seen: ['stall'], holding: null });
  });
});
