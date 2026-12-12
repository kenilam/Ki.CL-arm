import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import * as hex from 'arm/grid/hex';
import { layout } from 'arm/grid/layout';
import * as lines from 'arm/hub/lines';
import * as place from 'arm/hub/room';
import type { Room } from 'arm/hub/room';
import { HOME } from 'arm/model/kinematics';

import { body } from './body';
import { BODY, GOALS } from './constants';
import { create } from './create';
import * as goals from './goals';
import * as grids from './grid';
import { search } from './search';
import { step } from './step';
import type { Sight, Walker } from './types';

const FLOOR = { min: { x: -10, z: -10 }, max: { x: 10, z: 10 } };
const DT = 1 / 30;

const wall = (id: string, x: [number, number], z: [number, number]) => {
  return {
    id,
    min: { x: x[0], y: 0, z: z[0] },
    max: { x: x[1], y: 1, z: z[1] },
  };
};

const open = (obstacles: Room['obstacles'] = []): Room => {
  return { stations: [], lines: [], targets: [], obstacles, bounds: FLOOR };
};

const armed = (): Room => {
  const cells = [
    { hex: { q: 0, r: 0 }, arm: 'a' },
    { hex: { q: 1, r: 0 }, arm: 'b' },
  ];

  return {
    stations: cells.map(({ hex: at, arm }) => {
      return {
        arm,
        hex: at,
        layout: layout({}),
        cases: [],
        outbound: [],
        joints: HOME,
      };
    }),
    lines: lines.floor({
      cells,
      lines: [
        {
          id: 'line',
          cells: cells.map(({ hex: at }) => {
            return at;
          }),
        },
      ],
    }),
    targets: [],
    obstacles: [
      wall('crate', [-3, -2], [3, 4]),
      wall('post', [5, 5.3], [-4, -3.7]),
    ],
    bounds: FLOOR,
  };
};

const run = ({
  walkers,
  room,
  closed = new Set(),
  seconds,
  each = () => {
    return undefined;
  },
}: {
  walkers: Walker[];
  room: Room;
  closed?: Sight['closed'];
  seconds: number;
  each?: (time: number) => void;
}) => {
  const grid = grids.build({ room, closed, height: BODY.height });

  for (let time = 0; time < seconds; time += DT) {
    walkers.forEach((walker) => {
      const others = walkers
        .filter((other) => {
          return other !== walker;
        })
        .map(body);

      step({ walker, sight: { room, walkers: others, closed }, grid, dt: DT });
    });
    each(time);
  }
};

const trace = (id: string) => {
  const walker = create({ id, at: { x: 6, z: 6 }, height: BODY.height });
  const seen: string[] = [];

  run({
    walkers: [walker],
    room: armed(),
    seconds: 30,
    each: () => {
      seen.push(`${walker.at.x.toFixed(4)},${walker.at.z.toFixed(4)}`);
    },
  });

  return seen;
};

describe('a walker (D188)', () => {
  test('walks the same way every time from the same id, and another way from another', () => {
    assert.deepEqual(trace('walker-1'), trace('walker-1'), 'the same walk');
    assert.notDeepEqual(trace('walker-1'), trace('walker-2'), 'another walk');
  });

  test('never stands in anything, an arm as posed included, and keeps going from goal to goal', () => {
    const room = armed();
    const walker = create({
      id: 'walker-1',
      at: { x: 6, z: 6 },
      height: BODY.height,
    });
    const goals: string[] = [];

    run({
      walkers: [walker],
      room,
      seconds: 120,
      each: (time) => {
        assert.ok(
          place.fits(room, body(walker)),
          `in something at ${time.toFixed(2)} s, ${JSON.stringify(walker.at)}`
        );

        if (walker.goal) {
          goals.push(JSON.stringify(walker.goal));
        }
      },
    });

    assert.ok(
      new Set(goals).size >= 5,
      `${new Set(goals).size} goals in two minutes`
    );
  });

  test('holds for another walker in its way, then goes round it', () => {
    const walker = create({
      id: 'walker-1',
      at: { x: -3, z: 0.125 },
      height: BODY.height,
    });
    const other = body({
      id: 'walker-2',
      at: { x: 0, z: 0.125 },
      height: BODY.height,
    });
    const room = open();
    const grid = grids.build({ room, closed: new Set(), height: BODY.height });
    const states = new Set<string>();

    Object.assign(walker, { goal: { x: 3.125, z: 0.125 }, state: 'walking' });

    for (let time = 0; time < 10 && walker.state !== 'waiting'; time += DT) {
      step({
        walker,
        sight: { room, walkers: [other], closed: new Set() },
        grid,
        dt: DT,
      });
      states.add(walker.state);
      assert.ok(
        !place.collide(body(walker), other),
        `in the other walker at ${time.toFixed(2)} s`
      );
    }

    assert.ok(states.has('holding'), 'held first');
    assert.equal(walker.state, 'waiting', 'reached its goal');
    assert.ok(walker.at.x > 3, `at ${walker.at.x}`);
  });

  test('two walkers meeting head on in a corridor both get by', () => {
    const room = open([
      wall('north', [-6, 6], [1, 1.5]),
      wall('south', [-6, 6], [-1.5, -1]),
    ]);
    const walkers = [
      create({
        id: 'walker-1',
        at: { x: -4.875, z: 0.125 },
        height: BODY.height,
      }),
      create({
        id: 'walker-2',
        at: { x: 4.875, z: 0.125 },
        height: BODY.height,
      }),
    ];

    walkers[0].goal = { x: 4.875, z: 0.125 };
    walkers[1].goal = { x: -4.875, z: 0.125 };
    walkers.forEach((walker) => {
      walker.state = 'walking';
    });

    run({
      walkers,
      room,
      seconds: 30,
      each: (time) => {
        assert.ok(
          !place.collide(body(walkers[0]), body(walkers[1])),
          `walked into each other at ${time.toFixed(2)} s`
        );
      },
    });

    assert.ok(
      walkers[0].at.x > 2 || walkers[0].goal?.x !== 4.875,
      'the first got by'
    );
    assert.ok(
      walkers[1].at.x < -2 || walkers[1].goal?.x !== -4.875,
      'the second got by'
    );
  });

  test('walkers put on top of each other step apart and walk on, none walled in on an open floor', () => {
    const put: [string, number, number][] = [
      ['walker-3', 1.854, 2.32],
      ['walker-4', 1.865, 3.077],
      ['walker-5', 1.299, 2.915],
      ['walker-6', 1.657, 3.546],
      ['walker-7', 1.596, 3.783],
      ['walker-8', 1.057, 3.369],
    ];
    const walkers = put.map(([id, x, z]) => {
      return create({ id, at: { x, z }, height: BODY.height });
    });
    const furthest = new Map<string, number>();
    const walled = new Set<string>();

    run({
      walkers,
      room: open(),
      seconds: 20,
      each: () => {
        walkers.forEach((walker, index) => {
          const [, x, z] = put[index];
          const gone = Math.hypot(walker.at.x - x, walker.at.z - z);

          furthest.set(walker.id, Math.max(furthest.get(walker.id) ?? 0, gone));

          if (walker.state === 'walled') {
            walled.add(walker.id);
          }
        });
      },
    });

    assert.deepEqual([...walled], [], 'none walled in');
    walkers.forEach(({ id }) => {
      assert.ok(furthest.get(id)! > 1, `${id} walked ${furthest.get(id)} m`);
    });
  });

  test('walled in, it stands still and tries again only every few seconds', () => {
    const room = open([
      wall('north', [-1, 1], [0.6, 1]),
      wall('south', [-1, 1], [-1, -0.6]),
      wall('east', [0.6, 1], [-1, 1]),
      wall('west', [-1, -0.6], [-1, 1]),
    ]);
    const walker = create({
      id: 'walker-1',
      at: { x: 0.125, z: 0.125 },
      height: BODY.height,
    });

    run({ walkers: [walker], room, seconds: 10 });

    assert.equal(walker.state, 'walled');
    assert.deepEqual(walker.at, { x: 0.125, z: 0.125 });
    assert.ok(walker.searches <= 5, `${walker.searches} searches in 10 s`);
  });

  test('standing within its reach of a wall, where its own square is marked, it still steps out and walks on', () => {
    const at = { x: 0.1, z: 0.1 };
    const walker = create({
      id: 'walker-1',
      at: { ...at },
      height: BODY.height,
    });

    run({
      walkers: [walker],
      room: open([wall('wall', [-0.7, 0.9], [0.37, 0.445])]),
      seconds: 3,
    });
    assert.notEqual(walker.state, 'walled');
    assert.ok(Math.hypot(walker.at.x - at.x, walker.at.z - at.z) > 1);
  });

  test('a taller walker is wider, so it keeps further from what stands: a gap a 1.4 m walker gets through stops a 2 m one (D188)', () => {
    const room = open([
      wall('left', [-10, -0.475], [-0.1, 0.1]),
      wall('right', [0.475, 10], [-0.1, 0.1]),
    ]);
    const through = (height: number) => {
      const grid = grids.build({ room, closed: new Set(), height });
      const { cost } = search({
        grid,
        from: grids.cell({ grid, at: { x: 0.125, z: -3 } }),
        blocked: grid.standing,
      });

      return Number.isFinite(
        cost[grids.cell({ grid, at: { x: 0.125, z: 3 } })]
      );
    };

    assert.ok(through(1.4), 'a 1.4 m walker gets through');
    assert.ok(!through(2), 'a 2 m walker does not');
  });

  test('walks out of a unit standing by and keeps out of it', () => {
    const key = hex.index({ q: 0, r: 0 });
    const closed = new Set([key]);
    const walker = create({
      id: 'walker-1',
      at: { x: 1.125, z: 0.125 },
      height: BODY.height,
    });
    let out = -1;

    run({
      walkers: [walker],
      room: open(),
      closed,
      seconds: 60,
      each: (time) => {
        const inside = hex.index(hex.at(walker.at)) === key;

        if (!inside && out < 0) {
          out = time;
        }

        assert.ok(out < 0 || !inside, `back in at ${time.toFixed(2)} s`);
      },
    });

    assert.ok(out >= 0 && out < 3, `out after ${out} s`);
  });

  test('stands still when the tick has no time, as on a paused floor', () => {
    const walker = create({
      id: 'walker-1',
      at: { x: 6, z: 6 },
      height: BODY.height,
    });

    run({ walkers: [walker], room: armed(), seconds: 3 });

    const before = structuredClone(walker);
    const room = armed();

    step({
      walker,
      sight: { room, walkers: [], closed: new Set() },
      grid: grids.build({ room, closed: new Set(), height: BODY.height }),
      dt: 0,
    });

    assert.deepEqual(walker, before);
  });

  test("picks some goals within an arm's reach and some beyond", () => {
    const room = armed();
    const grid = grids.build({ room, closed: new Set(), height: BODY.height });
    const walker = create({
      id: 'walker-1',
      at: { x: 6, z: 6 },
      height: BODY.height,
    });
    const { cost } = search({
      grid,
      from: grids.cell({ grid, at: walker.at }),
      blocked: grid.standing,
    });
    const near = Array.from({ length: 300 }, () => {
      const at = grids.centre({
        grid,
        cell: goals.pick({
          walker,
          grid,
          sight: { room, walkers: [], closed: new Set() },
          cost,
        }),
      });

      return room.stations.some((station) => {
        const base = hex.centre(station.hex);

        return Math.hypot(at.x - base.x, at.z - base.z) <= GOALS.reach;
      });
    }).filter(Boolean).length;

    assert.ok(near >= 100 && near < 300, `${near} of 300 within reach`);
  });
});
