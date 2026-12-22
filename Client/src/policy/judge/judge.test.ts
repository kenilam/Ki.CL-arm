import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Placement } from 'arm/protocol';

import { BEGIN, type Given, judge } from '.';
import { yawed } from './turns';

/** A case 60 by 40 by 35 cm whose spot is level at 1.4 m out, turned 30°. */
const SPOT = {
  at: { x: 0, y: 0.2, z: 1.4 },
  size: [0.6, 0.4, 0.35] as [number, number, number],
  yaw: Math.PI / 6,
};
const SET: Placement = {
  id: 'c1',
  size: SPOT.size,
  at: SPOT.at,
  quaternion: yawed(SPOT.yaw),
};
const PAD = {
  at: { x: 0, y: 0.46, z: 1.4 },
  quaternion: { x: Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 },
};

/** The case let go at its spot, resting, the pad 6 cm above it, the valve shut. */
const given = (
  change: Partial<Given> = {},
  reading: Partial<Given['reading']> = {}
): Given => {
  return {
    reading: {
      pad: PAD,
      holding: null,
      goal: SET,
      contacts: [],
      sensors: [],
      ...reading,
    },
    goal: { stage: 'case', case: 'c1', spot: SPOT, known: ['o1'] },
    open: false,
    event: null,
    judged: {
      seconds: 6,
      best: 0,
      since: 5,
      picked: { x: 1, y: 0.5, z: 1 },
      last: { pad: PAD, goal: SET },
    },
    ...change,
  };
};

const verdict = (
  change?: Partial<Given>,
  reading?: Partial<Given['reading']>
) => {
  const { verdict: said, reason } = judge(given(change, reading));

  return [said, reason];
};

test('a case let go at its spot, resting, with the pad 5 cm clear is done, turned a half turn too (D275, D294)', () => {
  assert.deepEqual(verdict(), ['done', null]);

  const halfway = { ...SET, quaternion: yawed(SPOT.yaw + Math.PI) };

  assert.deepEqual(
    verdict(
      { judged: { ...given().judged, last: { pad: PAD, goal: halfway } } },
      { goal: halfway }
    ),
    ['done', null]
  );
});

test('a case turned a quarter, 2 cm off, still moving, held, or the pad 4 cm off it is not done', () => {
  const quarter = { ...SET, quaternion: yawed(SPOT.yaw + Math.PI / 2) };
  const off = { ...SET, at: { ...SET.at, x: 0.02 } };
  const moving = { ...SET, at: { ...SET.at, x: 0.002 } };

  [
    verdict(
      { judged: { ...given().judged, last: { pad: PAD, goal: quarter } } },
      { goal: quarter }
    ),
    verdict(
      { judged: { ...given().judged, last: { pad: PAD, goal: off } } },
      { goal: off }
    ),
    verdict({}, { goal: moving }),
    verdict({ open: true }),
    verdict({}, { pad: { ...PAD, at: { ...PAD.at, y: 0.43 } } }),
  ].forEach((said) => {
    assert.deepEqual(said, [null, null]);
  });
});

test('the carried case may touch the pile only within its height of where it was picked up or its spot (D296)', () => {
  const carried = (y: number) => {
    return verdict(
      { open: true, judged: { ...given().judged, picked: null } },
      {
        holding: 'c1',
        goal: { ...SET, at: { x: 1, y, z: 1 } },
        contacts: [[{ kind: 'carried' }, { kind: 'pile' }]],
      }
    );
  };
  const picking = { ...given().judged, picked: { x: 1, y: 0.5, z: 1 } };

  assert.deepEqual(
    verdict(
      { open: true, judged: picking },
      {
        holding: 'c1',
        goal: { ...SET, at: { x: 1, y: 0.8, z: 1 } },
        contacts: [[{ kind: 'carried' }, { kind: 'pile' }]],
      }
    ),
    [null, null]
  );
  assert.deepEqual(
    verdict(
      { open: true, judged: picking },
      {
        holding: 'c1',
        goal: { ...SET, at: { x: 1, y: 0.95, z: 1 } },
        contacts: [[{ kind: 'carried' }, { kind: 'pile' }]],
      }
    ),
    ['failed', 'touch']
  );
  assert.deepEqual(
    carried(0.5),
    [null, null],
    'gripped this tick, where it stands'
  );
});

test('the links touching anything, the pad touching another case, or a sighting not known fails the job; the pad on its case does not (D275)', () => {
  assert.deepEqual(
    verdict({}, { contacts: [[{ kind: 'arm' }, { kind: 'pile' }]] }),
    ['failed', 'touch']
  );
  assert.deepEqual(
    verdict({}, { contacts: [[{ kind: 'pad' }, { kind: 'pile' }]] }),
    ['failed', 'touch']
  );
  assert.deepEqual(
    verdict({}, { contacts: [[{ kind: 'pad' }, { kind: 'goal' }]] }),
    ['done', null]
  );
  assert.deepEqual(verdict({}, { sensors: [{ seen: ['o1'] }] }), [
    'done',
    null,
  ]);
  assert.deepEqual(verdict({}, { sensors: [{ seen: ['w1'] }] }), [
    'failed',
    'seen',
  ]);
  assert.deepEqual(verdict({ event: 'missed' }), ['failed', 'missed']);
});

test('a case let go with nothing under it fails the job, after a touch on the same tick (D393)', () => {
  const on = [[{ kind: 'goal' as const }, { kind: 'pile' as const }]];
  const link = [[{ kind: 'arm' as const }, { kind: 'pile' as const }]];

  assert.deepEqual(verdict({ event: 'release' }), ['failed', 'dropped']);
  assert.deepEqual(verdict({ event: 'release' }, { contacts: on }), [
    'done',
    null,
  ]);
  assert.deepEqual(verdict({ event: 'release' }, { contacts: link }), [
    'failed',
    'touch',
  ]);
});

test('a job fails with no 2 cm of progress for 5 s, or once 20 s have gone (D293)', () => {
  const away = { ...SET, at: { ...SET.at, x: 0.5 } };
  const waiting = (judged: Partial<Given['judged']>) => {
    return verdict(
      {
        judged: {
          ...given().judged,
          last: { pad: PAD, goal: away },
          ...judged,
        },
      },
      { goal: away }
    );
  };

  assert.deepEqual(waiting({ best: 0.5, seconds: 4.9, since: 0 }), [
    null,
    null,
  ]);
  assert.deepEqual(waiting({ best: 0.5, seconds: 5, since: 0 }), [
    'failed',
    'stalled',
  ]);
  assert.deepEqual(waiting({ best: 0.53, seconds: 5, since: 0 }), [null, null]);
  assert.deepEqual(waiting({ best: 0.53, seconds: 19.99, since: 18 }), [
    'failed',
    'late',
  ]);
});

test('a goal starts with nothing measured, and the first grip starts the best again, from the case to its spot', () => {
  const start = judge(
    given(
      { judged: BEGIN },
      {
        holding: null,
        pad: { ...PAD, at: { x: 1, y: 0.46, z: 1 } },
        goal: { ...SET, at: { x: 1, y: 0.2, z: 1 } },
      }
    )
  );
  const grip = judge(
    given(
      { open: true, judged: { ...start.judged, best: 0.01 } },
      {
        holding: 'c1',
        pad: { ...PAD, at: { x: 1, y: 0.46, z: 1 } },
        goal: { ...SET, at: { x: 1, y: 0.2, z: 1 } },
      }
    )
  );

  assert.ok(Math.abs(start.judged.best! - 0.06) < 1e-12);
  assert.deepEqual(grip.judged.picked, { x: 1, y: 0.2, z: 1 });
  assert.ok(Math.abs(grip.judged.best! - Math.hypot(1, 0, 0.4)) < 1e-12);
});
