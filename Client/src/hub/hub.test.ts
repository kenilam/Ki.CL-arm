import assert from 'node:assert/strict';
import { afterEach, describe, test } from 'node:test';

// Controller
import { DRIFT, TICK } from 'arm/physics/constants';
import { local } from 'arm/station/local';

// Grid
import { childCentre, childIndex } from 'arm/grid/child';
import { centre, type Hex, neighbour, type Side, SIDES } from 'arm/grid/hex';
import * as hex from 'arm/grid/hex';

// Grid
import { alongBelt, on, onBelt, onLine, slot } from 'arm/grid/layout';

// Model
import { REST } from 'arm/model/kinematics';

// Protocol
import type { Obstacle } from 'arm/protocol';
import type { Other } from 'arm/station';

// Partials
import { type Cell, create, type Line } from './hub';
import * as lines from './lines';
import { rules } from './structure';
import * as physics from 'arm/physics';

await physics.load();

/** Every hub a test made, closed once the test is done so its arms' worlds give back their memory. */
const made: ReturnType<typeof create>[] = [];

afterEach(() => {
  made.splice(0).forEach((hub) => {
    hub.close();
  });
});

/** A hub over `cells` and `lines`, with an in-process controller for each arm, and a way to run it all. */
const build = (cells: Cell[], lines: Line[]) => {
  const hub = create({ cells, lines, connect: local });
  const steps = 8;

  made.push(hub);

  cells.forEach(({ hex }) => {
    return hub.load(hex);
  });

  const run = (seconds: number, until: () => boolean) => {
    for (let at = 0; at < seconds && !until(); at += steps * TICK) {
      hub.tick(steps);
    }
  };

  const log = () => {
    return hub
      .drain()
      .filter(({ event }) => {
        return event.type === 'note';
      })
      .map(({ arm, event }) => {
        return event.type === 'note'
          ? `${arm}: ${[event.key, event.values?.case, event.values?.pallet, ...(event.values?.obstacles ?? [])].filter(Boolean).join(' ')}`
          : '';
      });
  };

  return { hub, log, run };
};

const one = (to: Hex, parent: Hex) => {
  return {
    id: 'p1',
    at: { parent, slot: 3 as const },
    to,
    queue: ['c1'],
    count: 1,
    cases: [
      {
        id: 'c1',
        mass: 5,
        size: [0.5, 0.3, 0.4] as [number, number, number],
        at: { x: 0, y: 0.294, z: 0 },
        yaw: 0,
      },
    ],
  };
};

describe('the hub', () => {
  test('refuses a line no arm can reach', () => {
    const a = { q: 0, r: 0 };
    const far = { q: 4, r: 4 };

    assert.throws(() => {
      return build(
        [{ hex: a, arm: 'arm-a' }],
        [{ id: 'line', cells: [far, neighbour(far, 0)] }]
      );
    });
  });

  test('refuses a pallet on a slot something already stands on, and keeps the one there', () => {
    const a = { q: 0, r: 0 };
    const { hub } = build([{ hex: a, arm: 'arm-a' }], []);

    assert.equal(hub.place(one(a, a)), null);
    assert.equal(hub.place({ ...one(a, a), id: 'p2' }), 'slot_taken');
    assert.deepEqual(
      hub.board.targets().map(({ id }) => {
        return id;
      }),
      ['p1']
    );
  });

  test('one arm with no belt restacks a pallet bound for its own cell onto a pallet of its own', () => {
    const a = { q: 0, r: 0 };
    const { hub, log, run } = build([{ hex: a, arm: 'arm-a' }], []);
    const lines: string[] = [];

    hub.place(one(a, a));
    // The arm lifts off the stack before it lets the pallet go.
    run(60, () => {
      lines.push(...log());

      return (
        lines.some((line) => {
          return line.includes('received');
        }) && !hub.board.targets()[0].queue.length
      );
    });

    assert.ok(
      lines.some((line) => {
        return line.startsWith('arm-a: new_pallet');
      }),
      lines.join('\n')
    );
    assert.ok(
      lines.some((line) => {
        return line === 'arm-a: received c1';
      }),
      lines.join('\n')
    );
    assert.deepEqual(hub.board.targets()[0].queue, []);
  });

  test('a pallet bound for the next cell is sent over the belt and delivered there', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const { hub, log, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );
    const lines: string[] = [];

    hub.place(one(b, a));
    run(90, () => {
      lines.push(...log());

      return lines.some((line) => {
        return line.includes('received');
      });
    });

    assert.ok(
      lines.some((line) => {
        return line.startsWith('arm-b: new_pallet');
      }),
      lines.join('\n')
    );
    assert.ok(
      hub.stations.get('1,0')!.snapshot().cases.c1,
      'stacked on a pallet at the end of the line'
    );
    assert.deepEqual(hub.board.targets()[0].queue, []);
    assert.equal(hub.board.targets()[0].claimed, null);
  });

  test('a floor saved with a case riding its belt, made again on new threads, goes on and delivers it as the one it came from does (D190)', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const { hub, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );

    hub.place(one(b, a));
    run(60, () => {
      return Boolean(hub.riders.get('line')?.length);
    });
    assert.equal(hub.riders.get('line')?.length, 1, 'a case rides the belt');

    let saved: Parameters<Parameters<typeof hub.save>[0]['saved']>[0] | null =
      null;

    hub.save({
      worlds: true,
      saved: (floor) => {
        saved = structuredClone(floor);
      },
    });
    assert.ok(saved, 'every station answered at once');

    const again = create({ saved, connect: local });
    const steps = 8;

    made.push(again);
    assert.deepEqual(again.riders, hub.riders);
    assert.deepEqual(again.board.targets(), hub.board.targets());
    assert.deepEqual(
      again.stations.get('1,0')!.snapshot(),
      hub.stations.get('1,0')!.snapshot()
    );

    [hub, again].forEach((floor) => {
      for (
        let at = 0;
        at < 60 && !floor.stations.get('1,0')!.snapshot().cases.c1;
        at += steps * TICK
      ) {
        floor.tick(steps);
      }

      assert.ok(
        floor.stations.get('1,0')!.snapshot().cases.c1,
        'stacked on a pallet at the end of the line'
      );
    });
  });

  test("a pallet under its arm's belt is left, and the arm says why once", () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const { hub, log, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );
    const lines: string[] = [];

    assert.equal(hub.place({ ...one(b, a), at: { parent: a, slot: 1 } }), null);
    run(5, () => {
      lines.push(...log());

      return false;
    });

    assert.deepEqual(
      lines.filter((line) => {
        return line.includes('under_belt');
      }),
      ['arm-a: under_belt p1']
    );
    assert.equal(hub.board.targets()[0].claimed, null);
  });

  test('a pallet where no arm stands is left, and the floor says why once', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const { hub, log, run } = build([{ hex: a, arm: 'arm-a' }], []);
    const lines: string[] = [];

    assert.equal(hub.place({ ...one(a, b), at: { parent: b, slot: 3 } }), null);
    run(5, () => {
      lines.push(...log());

      return false;
    });

    assert.deepEqual(
      lines.filter((line) => {
        return line.includes('unreached');
      }),
      ['null: unreached p1']
    );
    assert.equal(hub.board.targets()[0].claimed, null);
  });

  test("a case knocked loose into a cell goes to that cell's arm, which takes it (D178)", () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const { hub, log, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      []
    );
    const { x, z } = centre(b);
    const lines: string[] = [];

    // As arm-a's station says it when a case it held comes to rest in b.
    hub.loose.set('k', {
      own: {
        id: 'k',
        mass: 5,
        size: [0.5, 0.3, 0.4],
        at: { x: x + 1.6, y: 0.15, z },
        yaw: 0,
      },
      to: b,
    });
    run(60, () => {
      lines.push(...log());

      return lines.includes('arm-b: set_down_buffer k');
    });

    assert.equal(hub.loose.size, 0);
    assert.ok(lines.includes('arm-b: set_down_buffer k'), lines.join('\n'));
    assert.ok(
      !lines.some((line) => {
        return line.startsWith('arm-a') && line.includes(' k');
      }),
      lines.join('\n')
    );
  });

  test('a case knocked loose where no arm stands is held by the hub, and the floor says why once (D178)', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const { hub, log, run } = build([{ hex: a, arm: 'arm-a' }], []);
    const { x, z } = centre(b);
    const lines: string[] = [];

    hub.loose.set('k', {
      own: {
        id: 'k',
        mass: 5,
        size: [0.5, 0.3, 0.4],
        at: { x: x + 1.6, y: 0.15, z },
        yaw: 0,
      },
      to: b,
    });
    run(5, () => {
      lines.push(...log());

      return false;
    });

    assert.deepEqual(
      lines.filter((line) => {
        return line.includes('unreachable');
      }),
      ['null: unreachable k']
    );
    assert.ok(hub.loose.has('k'));
  });

  test("a belt that would move an arm's buffer onto its pallet is refused", () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 3);
    const { hub, run } = build([{ hex: a, arm: 'arm-a' }], []);
    const buffer = () => {
      return hub.layouts().stations[0].layout.buffer;
    };

    hub.place({ ...one(a, a), at: { parent: a, slot: 2 }, queue: [] });
    run(1, () => {
      return false;
    });

    const was = buffer();

    assert.equal(
      hub.structure(
        [
          { hex: a, arm: 'arm-a' },
          { hex: b, arm: 'arm-b' },
        ],
        [{ id: 'line', cells: [a, b] }]
      ),
      'slot_taken',
      'the belt lies over the buffer, and a floor rebuilt from the draft would set it on the pallet'
    );
    assert.deepEqual(buffer(), was);
  });

  test('a case taken off the queue while its arm works the pallet stays on it, and the rest go', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const { hub, log, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );
    const cases = ['c1', 'c2'].map((id, index) => {
      return {
        id,
        mass: 5,
        size: [0.5, 0.3, 0.4] as [number, number, number],
        at: { x: index ? 0.28 : -0.28, y: 0.294, z: 0 },
        yaw: 0,
      };
    });
    const pallet = () => {
      return hub.board.targets().find(({ id }) => {
        return id === 'p1';
      });
    };
    const lines: string[] = [];

    hub.place({
      id: 'p1',
      at: { parent: a, slot: 3 },
      to: b,
      queue: ['c1', 'c2'],
      cases,
      count: 2,
    });
    run(10, () => {
      return !!pallet()?.claimed;
    });
    hub.plan('p1', { queue: ['c1'] });
    run(120, () => {
      lines.push(...log());

      return (
        !!hub.stations.get('1,0')!.snapshot().cases.c1 &&
        pallet()?.claimed === null
      );
    });

    assert.ok(hub.stations.get('1,0')!.snapshot().cases.c1, lines.join('\n'));
    assert.deepEqual(
      pallet()?.cases.map(({ id }) => {
        return id;
      }),
      ['c2']
    );
    assert.deepEqual(pallet()?.queue, []);
  });

  test('a case taken off the queue while its arm goes for it stays on its pallet, and the arm stops', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const { hub, log, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );
    const station = hub.stations.get('0,0')!;
    const pallet = () => {
      return hub.board.targets().find(({ id }) => {
        return id === 'p1';
      });
    };
    const lines: string[] = [];

    hub.place(one(b, a));
    run(10, () => {
      return station.snapshot().job === 'c1';
    });
    assert.equal(station.snapshot().job, 'c1');
    assert.equal(station.snapshot().holding, null);
    hub.plan('p1', { queue: [] });
    run(30, () => {
      lines.push(...log());

      return pallet()?.claimed === null;
    });

    const rested = () => {
      const pad = station.snapshot().pad;

      return (
        !!pad &&
        Math.hypot(pad.at.x - REST.x, pad.at.y - REST.y, pad.at.z - REST.z) <
          0.05
      );
    };

    run(15, rested);

    assert.equal(station.snapshot().job, null, lines.join('\n'));
    assert.ok(
      pallet()?.cases.some(({ id }) => {
        return id === 'c1';
      }),
      lines.join('\n')
    );
    assert.equal(hub.stations.get('1,0')!.snapshot().cases.c1, undefined);
    assert.ok(rested(), 'back up at rest');
  });

  test('a case taken off the queue as its arm comes down below the top of the pile beside it leaves the arm free for the rest', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const { hub, log, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );
    const station = hub.stations.get('0,0')!;
    const end = hub.stations.get('1,0')!;
    const box = (
      id: string,
      size: [number, number, number],
      [x, y, z]: [number, number, number]
    ) => {
      return { id, mass: 12, size, at: { x, y, z }, yaw: 0 };
    };
    // Two piles side by side, the second's top layer above the first's.
    const piles = [
      {
        id: 'p0',
        slot: 0 as const,
        cases: [
          box('p0-a0', [0.4, 0.3, 0.5], [-0.205, 0.294, 0]),
          box('p0-a1', [0.4, 0.3, 0.5], [0.205, 0.294, 0]),
          box('p0-b0', [0.5, 0.3, 0.4], [-0.255, 0.594, -0.205]),
          box('p0-b1', [0.5, 0.3, 0.4], [-0.255, 0.594, 0.205]),
          box('p0-b2', [0.5, 0.3, 0.4], [0.255, 0.594, -0.205]),
          box('p0-b3', [0.5, 0.3, 0.4], [0.255, 0.594, 0.205]),
          box('p0-c0', [0.6, 0.35, 0.4], [0, 0.919, -0.205]),
          box('p0-c1', [0.6, 0.35, 0.4], [0, 0.919, 0.205]),
        ],
      },
      {
        id: 'p4',
        slot: 4 as const,
        cases: [
          box('p4-a0', [0.4, 0.35, 0.6], [-0.205, 0.319, 0]),
          box('p4-a1', [0.4, 0.35, 0.6], [0.205, 0.319, 0]),
          box('p4-b0', [0.6, 0.35, 0.4], [0, 0.669, -0.205]),
          box('p4-b1', [0.6, 0.35, 0.4], [0, 0.669, 0.205]),
          box('p4-c0', [0.4, 0.3, 0.5], [-0.205, 0.994, 0]),
          box('p4-c1', [0.4, 0.3, 0.5], [0.205, 0.994, 0]),
        ],
      },
    ];
    const queued = ['p0-c0', 'p0-c1', 'p4-c0', 'p4-c1'];
    const lines: string[] = [];

    piles.forEach(({ id, slot, cases }) => {
      hub.place({
        id,
        at: { parent: a, slot },
        to: b,
        count: cases.length,
        cases,
        queue: queued.filter((one) => {
          return one.startsWith(id);
        }),
      });
    });
    // On its way down to the first, below the top of the pile beside it, its hand still empty.
    run(20, () => {
      const pad = station.snapshot().pad;

      return (
        !!station.snapshot().job &&
        !station.snapshot().holding &&
        !!pad &&
        pad.at.y < 0.994 + 0.15 - 0.02
      );
    });

    const cancelled = station.snapshot().job as string;
    const pallet = cancelled.split('-')[0];
    const rest = queued.filter((one) => {
      return one !== cancelled;
    });

    assert.equal(station.snapshot().holding, null);
    hub.plan(pallet, {
      queue: rest.filter((one) => {
        return one.startsWith(pallet);
      }),
    });
    run(120, () => {
      lines.push(...log());

      return rest.every((one) => {
        return !!end.snapshot().cases[one];
      });
    });

    rest.forEach((one) => {
      assert.ok(end.snapshot().cases[one], `${one}\n${lines.join('\n')}`);
    });
    assert.equal(end.snapshot().cases[cancelled], undefined);
  });

  test('a case taken off the queue as the arm takes hold of it goes back on its pallet, and the next goes', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const { hub, log, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );
    const station = hub.stations.get('0,0')!;
    const end = hub.stations.get('1,0')!;
    const pallet = (id: string, slot: 3 | 4) => {
      const made = one(b, a);

      return {
        ...made,
        id,
        at: { parent: a, slot },
        queue: [`${id}-case`],
        cases: [{ ...made.cases[0], id: `${id}-case` }],
      };
    };
    const lines: string[] = [];

    hub.place(pallet('p1', 3));
    hub.place(pallet('p2', 4));
    // The vacuum taking hold: the arm takes no new plan until it has.
    run(20, () => {
      return (
        (station.snapshot().joints?.grip ?? 0) > 0.05 &&
        !station.snapshot().holding
      );
    });
    assert.equal(station.snapshot().holding, null);

    const cancelled = station.snapshot().job as string;
    const other = cancelled === 'p1-case' ? 'p2-case' : 'p1-case';

    hub.plan(cancelled.split('-')[0], { queue: [] });
    run(60, () => {
      lines.push(...log());

      return !!end.snapshot().cases[other];
    });

    assert.ok(end.snapshot().cases[other], lines.join('\n'));
    assert.ok(
      hub.board
        .targets()
        .find(({ id }) => {
          return id === cancelled.split('-')[0];
        })
        ?.cases.some(({ id }) => {
          return id === cancelled;
        }),
      lines.join('\n')
    );
  });

  test('a case taken off the queue while the arm holds it goes back where it was picked up', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const { hub, log, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );
    const station = hub.stations.get('0,0')!;
    const pallet = () => {
      return hub.board.targets().find(({ id }) => {
        return id === 'p1';
      });
    };
    const lines: string[] = [];
    const placed = one(b, a);

    hub.place(placed);
    run(20, () => {
      return station.snapshot().holding?.id === 'c1';
    });
    assert.equal(station.snapshot().holding?.id, 'c1');
    hub.plan('p1', { queue: [] });
    run(30, () => {
      lines.push(...log());

      return pallet()?.claimed === null;
    });

    const back = pallet()?.cases.find(({ id }) => {
      return id === 'c1';
    });

    assert.ok(back, lines.join('\n'));
    // The record takes where it came to rest, not the planned spot (D178).
    assert.ok(
      Math.hypot(
        back.at.x - placed.cases[0].at.x,
        back.at.y - placed.cases[0].at.y,
        back.at.z - placed.cases[0].at.z
      ) < DRIFT.distance,
      JSON.stringify(back.at)
    );
    assert.equal(hub.riders.get('line')?.length ?? 0, 0);
  });

  test('a case taken off the queue nearer where it is going than where it came from completes the trip', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const { hub, log, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );
    const station = hub.stations.get('0,0')!;
    const [x, , z] = slot(3);
    const travelled = () => {
      const { holding, pad } = station.snapshot();

      return !!holding && !!pad && Math.hypot(pad.at.x - x, pad.at.z - z) > 1.6;
    };
    const lines: string[] = [];

    hub.place(one(b, a));
    run(20, travelled);
    assert.ok(travelled(), 'carried most of the way to the belt');
    hub.plan('p1', { queue: [] });
    run(60, () => {
      lines.push(...log());

      return !!hub.stations.get('1,0')!.snapshot().cases.c1;
    });

    assert.ok(hub.stations.get('1,0')!.snapshot().cases.c1, lines.join('\n'));
  });

  test('a case set aside on the buffer is queued on the buffer and sent where its pallet was bound, once the pallet is gone', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const { hub, log, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );
    const station = hub.stations.get('0,0')!;
    const end = hub.stations.get('1,0')!;
    const made = one(b, a);
    const lines: string[] = [];

    hub.place({
      ...made,
      queue: ['low'],
      count: 2,
      cases: [
        { ...made.cases[0], id: 'low' },
        {
          ...made.cases[0],
          id: 'top',
          at: { ...made.cases[0].at, y: made.cases[0].at.y + 0.3 },
        },
      ],
    });
    run(120, () => {
      lines.push(...log());

      return !!end.snapshot().cases.low && !station.snapshot().job;
    });

    assert.ok(end.snapshot().cases.low, lines.join('\n'));
    assert.ok(station.snapshot().cases.top, 'set aside on the buffer');

    hub.remove('p1');
    run(5, () => {
      return !hub.board.targets().length;
    });
    hub.buffer('arm-a', ['top']);
    run(10, () => {
      return station.snapshot().job === 'top';
    });
    assert.equal(station.snapshot().holding, null);
    hub.buffer('arm-a', []);
    run(1, () => {
      return false;
    });
    assert.equal(station.snapshot().job, null, 'taken off, the arm stops');
    hub.buffer('arm-a', ['top']);
    run(120, () => {
      lines.push(...log());

      return !!end.snapshot().cases.top;
    });

    assert.ok(end.snapshot().cases.top, lines.join('\n'));
  });

  test('an arm with a case queued on each of two pallets sends both without a wait, then goes back up to rest', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const { hub, log, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );
    const station = hub.stations.get('0,0')!;
    const end = hub.stations.get('1,0')!;
    const pallet = (id: string, slot: 3 | 4) => {
      const made = one(b, a);

      return {
        ...made,
        id,
        at: { parent: a, slot },
        queue: [`${id}-case`],
        cases: [{ ...made.cases[0], id: `${id}-case` }],
      };
    };
    const rested = () => {
      const pad = station.snapshot().pad;

      return (
        !!pad &&
        Math.hypot(pad.at.x - REST.x, pad.at.y - REST.y, pad.at.z - REST.z) <
          0.05
      );
    };
    const lines: string[] = [];

    hub.place(pallet('p1', 3));
    hub.place(pallet('p2', 4));
    run(90, () => {
      lines.push(...log());

      return (
        !!end.snapshot().cases['p1-case'] && !!end.snapshot().cases['p2-case']
      );
    });

    assert.ok(end.snapshot().cases['p2-case'], lines.join('\n'));
    run(15, rested);
    assert.ok(rested(), 'back up at rest');
  });

  test('an arm finds a wall its camera cannot see with its sensors, and plans again', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const { hub, log, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );
    const at = centre(a);
    const lines: string[] = [];

    // Across the arm's swing from its pallet to the belt, beside its stand: over no slot, so unseen from above (D243).
    hub.block(
      [
        {
          id: 'wall',
          shape: 'block',
          min: { x: at.x - 0.5, y: 0, z: at.z + 0.6 },
          max: { x: at.x + 0.5, y: 2, z: at.z + 0.7 },
        },
      ],
      false
    );
    hub.load(a);
    hub.place(one(b, a));
    run(40, () => {
      lines.push(...log());

      return lines.some((line) => {
        return line.includes('no_path');
      });
    });

    assert.ok(
      lines.some((line) => {
        return line.startsWith('arm-a: held wall');
      }),
      lines.join('\n')
    );
    assert.ok(
      lines.some((line) => {
        return /: no_path\S* c1\b/.test(line);
      }),
      lines.join('\n')
    );
  });

  test('while the visitor holds the floor, every arm holds where it is and every belt stands, and both go on after (D163)', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const { hub, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );
    const joints = () => {
      return Object.values(
        [...hub.stations.values()]
          .find((one) => {
            return one.id === 'arm-a';
          })!
          .snapshot().joints ?? {}
      );
    };
    const moved = (from: number[]) => {
      return Math.max(
        ...joints().map((value, index) => {
          return Math.abs(value - from[index]);
        })
      );
    };

    hub.place({ ...one(b, a), at: { parent: a, slot: 4 } });
    run(0.5, () => {
      return false;
    });
    hub.hold(true);
    // The hold reaches the arm, which brakes and comes to rest, and its pose the hub, a few frames on.
    run(1, () => {
      return false;
    });

    const held = joints();

    run(2, () => {
      return false;
    });
    assert.ok(moved(held) < 1e-3, 'the arm holds where it is');
    assert.equal(hub.running.get('line'), false, 'the belt stands');

    hub.hold(false);
    run(0.5, () => {
      return false;
    });
    assert.ok(moved(held) > 1e-2, 'the arm goes on');
  });

  test('while the floor is paused no time passes: nothing moves, each station still takes what it is sent, and all goes on at play (D181)', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const { hub, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );
    const station = hub.stations.get('0,0')!;
    const joints = () => {
      return Object.values(station.snapshot().joints ?? {});
    };
    const moved = (from: number[]) => {
      return Math.max(
        ...joints().map((value, index) => {
          return Math.abs(value - from[index]);
        })
      );
    };
    const made = one(b, a);

    hub.place({ ...made, at: { parent: a, slot: 4 } });
    run(0.5, () => {
      return false;
    });
    hub.play(false);
    run(0.1, () => {
      return false;
    });

    const paused = joints();

    run(2, () => {
      return false;
    });
    assert.equal(moved(paused), 0, 'the arm stands exactly where it was');
    assert.equal(hub.running.get('line'), false, 'the belt stands');

    hub.place({
      ...made,
      id: 'p2',
      at: { parent: a, slot: 3 },
      queue: [],
      cases: [{ ...made.cases[0], id: 'c2' }],
    });
    run(0.1, () => {
      return false;
    });
    assert.ok(
      station.snapshot().cases.c2,
      'the station holds the pile placed while paused'
    );
    assert.equal(moved(paused), 0, 'and the arm still stands');

    hub.play(true);
    run(0.5, () => {
      return false;
    });
    assert.ok(moved(paused) > 1e-2, 'the arm goes on');
  });

  test("an arm's alarm holds that arm alone: the belt carries a case on to it, and it takes the case once clear (D185)", () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const { hub, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );
    const riding = () => {
      return hub.riders.get('line')!;
    };

    // arm-b's alarm goes on, as its station's `alarm` puts it on.
    hub.alarms.add('arm-b');

    hub.place(one(b, a));
    run(60, () => {
      return riding().length > 0;
    });
    assert.equal(riding().length, 1, 'arm-a puts the case on the belt');

    const was = riding()[0].at;

    run(2, () => {
      return false;
    });
    assert.ok(riding()[0].at > was, 'the belt carries it on');

    hub.alarms.delete('arm-b');
    run(60, () => {
      return riding().length === 0;
    });
    assert.equal(riding().length, 0, 'arm-b takes it once clear');
  });

  test('a unit beyond the cap waits with its time stopped, takes what it is sent, and goes on from where it stopped once it runs again (D187)', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const c = { q: -4, r: 0 };
    const { hub, log, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
        { hex: c, arm: 'arm-c' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );
    const station = hub.stations.get('0,0')!;
    const joints = () => {
      return Object.values(station.snapshot().joints ?? {});
    };
    const riding = () => {
      return hub.riders.get('line')!;
    };
    const made = one(b, a);

    hub.cap(2);
    hub.view(centre(a));
    hub.place(made);
    run(60, () => {
      return riding().length > 0;
    });
    assert.deepEqual(
      [...hub.waiting()],
      ['arm-c'],
      "the belt's unit runs and the arm beyond the cap waits"
    );
    assert.deepEqual(
      hub.capacity(),
      { running: 2, next: 1 },
      'two arms run and the waiting unit would add one'
    );
    assert.equal(riding().length, 1, 'arm-a puts the case on the belt');

    hub.view(centre(c));
    run(0.1, () => {
      return false;
    });
    assert.deepEqual(
      [...hub.waiting()].sort(),
      ['arm-a', 'arm-b'],
      "the view moved: the arm by it runs and the belt's whole unit waits"
    );
    assert.deepEqual(hub.capacity(), { running: 1, next: 2 });
    assert.deepEqual(
      log()
        .filter((line) => {
          return /standby|resumed/.test(line);
        })
        .sort(),
      ['arm-a: standby', 'arm-b: standby', 'arm-c: resumed', 'arm-c: standby'],
      'each arm says when its unit stands by and when it runs again'
    );

    const stood = joints();
    const was = riding()[0].at;

    run(2, () => {
      return false;
    });
    assert.deepEqual(joints(), stood, 'the arm stands exactly where it was');
    assert.equal(riding()[0].at, was, 'the case on the belt stays put');
    assert.equal(hub.running.get('line'), false, 'the belt stands');

    hub.place({
      ...made,
      id: 'p2',
      at: { parent: a, slot: 4 },
      queue: [],
      cases: [{ ...made.cases[0], id: 'c2' }],
    });
    run(0.1, () => {
      return false;
    });
    assert.ok(
      station.snapshot().cases.c2,
      'the waiting station holds the pile placed meanwhile'
    );

    hub.view(centre(a));
    run(60, () => {
      return riding().length === 0;
    });
    assert.equal(riding().length, 0, 'once it runs, arm-b takes the case');
  });

  test('a unit with a station still building its worlds after a takeover stands by with nothing said of it, out of the cap, and runs once the station is built (D208)', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const c = { q: -4, r: 0 };
    const ticked = new Set<string>();
    let building = true;
    const hub = create({
      cells: [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
        { hex: c, arm: 'arm-c' },
      ],
      lines: [{ id: 'line', cells: [a, b] }],
      connect: (spec) => {
        const station = local(spec);
        const { tick } = station;

        station.tick = (...given) => {
          ticked.add(station.id);

          return tick(...given);
        };
        Object.defineProperty(station, 'building', {
          get: () => {
            return station.id === 'arm-b' && building;
          },
        });

        return station;
      },
    });
    const riding = () => {
      return hub.riders.get('line')!;
    };
    const run = (seconds: number, until: () => boolean) => {
      for (let at = 0; at < seconds && !until(); at += 8 * TICK) {
        hub.tick(8);
      }
    };
    const said = () => {
      return hub.drain().filter(({ event }) => {
        return event.type === 'note' && /standby|resumed/.test(event.key);
      });
    };

    made.push(hub);
    [a, b, c].forEach((at) => {
      return hub.load(at);
    });
    hub.place(one(b, a));
    run(2, () => {
      return false;
    });
    assert.deepEqual(
      [...hub.waiting()].sort(),
      ['arm-a', 'arm-b'],
      "the building station's whole unit stands by"
    );
    assert.deepEqual(
      [...ticked].sort(),
      ['arm-a', 'arm-c'],
      'the building station gets no tick'
    );
    assert.deepEqual(
      hub.capacity(),
      { running: 1, next: null },
      'the cap has no unit to grow into'
    );
    assert.equal(riding().length, 0, 'arm-a waits with its case');
    assert.deepEqual(said(), [], 'nothing is said of it');

    building = false;
    run(60, () => {
      return riding().length > 0;
    });
    assert.deepEqual([...hub.waiting()], [], 'the unit runs once it is built');
    assert.equal(riding().length, 1, 'arm-a puts the case on the belt');
    assert.deepEqual(said(), [], 'still nothing said');
  });

  test('an obstacle on a belt stops the line until it is taken off', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const { hub, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );
    const riding = () => {
      return hub.riders.get('line')!;
    };

    hub.place(one(b, a));
    run(60, () => {
      return riding().length > 0;
    });
    assert.equal(riding().length, 1, 'the case is on the belt');

    // A pillar on the belt a metre ahead of the case.
    const rider = riding()[0];
    const ahead = onLine(hub.layouts().lines[0], rider.at + 1);
    const pillar: Obstacle = {
      id: 'pillar',
      shape: 'block',
      min: { x: ahead.x - 0.1, y: 0, z: ahead.z - 0.1 },
      max: { x: ahead.x + 0.1, y: 2, z: ahead.z + 0.1 },
    };

    hub.block([pillar], true);

    const notes = hub.drain().filter(({ event }) => {
      return event.type === 'note' && event.key === 'belt_stopped';
    });

    assert.ok(notes.length, 'the log says the line stopped');

    const was = rider.at;

    run(3, () => {
      return false;
    });
    assert.equal(riding()[0]?.at, was, 'the case has not moved');
    assert.equal(hub.running.get('line'), false);

    hub.block([], true);
    run(60, () => {
      return riding().length === 0;
    });
    assert.equal(
      riding().length,
      0,
      'the case rides on once the belt is clear'
    );
    assert.equal(hub.running.get('line'), false, 'nothing left to carry');
  });

  test('a pallet bound for the end of a line rides past the arm between, untouched', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const c = neighbour(b, 0);
    const { hub, log, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
        { hex: c, arm: 'arm-c' },
      ],
      [{ id: 'line', cells: [a, b, c] }]
    );
    const lines: string[] = [];

    hub.place(one(c, a));
    run(150, () => {
      lines.push(...log());

      return lines.some((line) => {
        return line.includes('received');
      });
    });

    assert.ok(
      !lines.some((line) => {
        return line.startsWith('arm-b: picked');
      }),
      lines.join('\n')
    );
    assert.ok(
      lines.some((line) => {
        return line === 'arm-c: received c1';
      }),
      lines.join('\n')
    );
    assert.ok(!hub.stations.get('1,0')!.snapshot().cases.c1);
    assert.ok(hub.stations.get('2,0')!.snapshot().cases.c1);
  });

  test('a busy line keeps its cases apart and its arms clear of what rides it', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const c = neighbour(b, 0);
    const { hub, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
        { hex: c, arm: 'arm-c' },
      ],
      [{ id: 'line', cells: [a, b, c] }]
    );
    const stack = (prefix: string, count: number) => {
      return Array.from({ length: count }, (_, index) => {
        return {
          id: `${prefix}${index}`,
          mass: 5,
          size: [0.5, 0.3, 0.4] as [number, number, number],
          at: {
            x: index % 2 ? 0.28 : -0.28,
            y: 0.294 + Math.floor(index / 2) * 0.3,
            z: 0,
          },
          yaw: 0,
        };
      });
    };
    const queue = (prefix: string, count: number) => {
      return Array.from({ length: count }, (_, index) => {
        return `${prefix}${count - 1 - index}`;
      });
    };

    hub.place({
      id: 'p1',
      at: { parent: a, slot: 3 },
      to: c,
      queue: queue('a', 4),
      cases: stack('a', 4),
      count: 4,
    });
    hub.place({
      id: 'p2',
      at: { parent: b, slot: 3 },
      to: c,
      queue: queue('b', 4),
      cases: stack('b', 4),
      count: 4,
    });
    hub.place({
      id: 'p4',
      at: { parent: a, slot: 4 },
      to: c,
      queue: queue('d', 2),
      cases: stack('d', 2),
      count: 2,
    });

    let gap = Infinity;
    let collisions = 0;

    run(300, () => {
      for (const station of hub.stations.values()) {
        const { holding, pad, riders } = station.snapshot();
        const [belt] = station.layout.belts;

        riders.forEach((rider) => {
          return riders.forEach((other) => {
            if (rider !== other) {
              gap = Math.min(gap, Math.abs(rider.distance - other.distance));
            }
          });
        });

        // A held case low over the belt with a rider beside it.
        if (holding && pad && pad.at.y - holding.size[1] < belt.height + 0.3) {
          const along = alongBelt(belt, pad.at);
          const line = onBelt(belt, along);

          if (
            Math.hypot(line.x - pad.at.x, line.z - pad.at.z) < 0.5 &&
            riders.some((rider) => {
              return Math.abs(rider.distance - along) < 0.5;
            })
          ) {
            collisions += 1;
          }
        }
      }

      return (
        Object.keys(hub.stations.get('2,0')!.snapshot().cases).length === 10
      );
    });

    assert.equal(collisions, 0);
    assert.ok(gap > 0.55, `riders came within ${gap.toFixed(2)} m`);
    assert.equal(
      Object.keys(hub.stations.get('2,0')!.snapshot().cases).length,
      10
    );
  });

  test('refuses a pallet on the slot facing one across the edge to the next cell', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const { hub } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );

    hub.place({ ...one(b, a), id: 'p1', at: { parent: a, slot: 0 } });

    assert.equal(
      hub.place({ ...one(b, a), id: 'p2', at: { parent: b, slot: 3 } }),
      'slot_taken'
    );

    assert.deepEqual(
      hub.board.targets().map(({ id }) => {
        return id;
      }),
      ['p1']
    );
  });

  test('two arms at the end of a line, on either side, both take cases off it', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const c = neighbour(b, 0);
    const across = neighbour(c, 1);
    const { hub, log, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
        { hex: c, arm: 'arm-c' },
        { hex: across, arm: 'arm-d' },
      ],
      [{ id: 'line', cells: [a, b, c] }]
    );
    const lines: string[] = [];
    const cases = Array.from({ length: 4 }, (_, index) => {
      return {
        id: `c${index}`,
        mass: 5,
        size: [0.5, 0.3, 0.4] as [number, number, number],
        at: {
          x: index % 2 ? 0.28 : -0.28,
          y: 0.294 + Math.floor(index / 2) * 0.3,
          z: 0,
        },
        yaw: 0,
      };
    });

    hub.place({
      id: 'p1',
      at: { parent: a, slot: 3 },
      to: c,
      queue: ['c3', 'c2', 'c1', 'c0'],
      cases,
      count: 4,
    });
    hub.place({
      id: 'p2',
      at: { parent: b, slot: 3 },
      to: c,
      queue: ['d3', 'd2', 'd1', 'd0'],
      cases: cases.map((one) => {
        return { ...one, id: one.id.replace('c', 'd') };
      }),
      count: 4,
    });
    run(300, () => {
      lines.push(...log());

      return (
        lines.filter((line) => {
          return line.includes('received');
        }).length === 8
      );
    });

    const by = (arm: string) => {
      return lines.filter((line) => {
        return line.startsWith(`${arm}: received`);
      }).length;
    };

    assert.ok(
      hub.stations.get('3,-1')!.layout.belts[0].end,
      'the arm across is at the end too'
    );
    assert.ok(
      by('arm-c') > 0 && by('arm-d') > 0,
      `${by('arm-c')} by arm-c, ${by('arm-d')} by arm-d:\n${lines.join('\n')}`
    );
  });

  test('an arm across the belt from its station loads the top of a pile three layers high', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const c = neighbour(b, 0);
    const across = neighbour(b, 1);
    const { hub, log, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: across, arm: 'arm-d' },
        { hex: c, arm: 'arm-c' },
      ],
      [{ id: 'line', cells: [a, b, c] }]
    );
    const lines: string[] = [];
    const cases = Array.from({ length: 12 }, (_, index) => {
      return {
        id: `c${index}`,
        mass: 5,
        size: [0.5, 0.3, 0.4] as [number, number, number],
        at: {
          x: index % 2 ? 0.28 : -0.28,
          y: 0.294 + Math.floor(index / 4) * 0.3,
          z: Math.floor(index / 2) % 2 ? 0.22 : -0.22,
        },
        yaw: 0,
      };
    });

    hub.place({
      id: 'p1',
      at: { parent: across, slot: 2 },
      to: c,
      queue: ['c11'],
      cases,
      count: 12,
    });
    run(60, () => {
      lines.push(...log());

      return lines.some((line) => {
        return line.includes('set_down_belt');
      });
    });

    assert.ok(
      lines.some((line) => {
        return line.startsWith('arm-d: set_down_belt c11');
      }),
      lines.join('\n')
    );
  });

  test('refuses two belt lines that cross', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const c = neighbour(b, 0);
    const above = neighbour(b, 5);
    const below = neighbour(b, 2);

    assert.throws(() => {
      return build(
        [
          { hex: a, arm: 'arm-a' },
          { hex: c, arm: 'arm-c' },
          { hex: above, arm: 'arm-d' },
          { hex: below, arm: 'arm-e' },
        ],
        [
          { id: 'one', cells: [a, b, c] },
          { id: 'two', cells: [above, b, below] },
        ]
      );
    }, /cross/);
  });
  test('an obstacle moved near one arm reaches only the stations within reach of it', () => {
    const near = { q: 0, r: 0 };
    const far = { q: 3, r: 0 };
    const hub = create({
      cells: [
        { hex: near, arm: 'arm-near' },
        { hex: far, arm: 'arm-far' },
      ],
      lines: [],
      connect: (arm) => {
        return local(arm);
      },
    });

    made.push(hub);
    const told: string[] = [];

    hub.stations.forEach((station) => {
      const own = station.obstacles;

      station.obstacles = (...args) => {
        told.push(station.id);

        return own(...args);
      };
    });

    const at = centre(near);

    hub.block(
      [
        {
          id: 'crate',
          shape: 'block',
          min: { x: at.x + 1, y: 0, z: at.z - 0.2 },
          max: { x: at.x + 1.4, y: 0.6, z: at.z + 0.2 },
        },
      ],
      true
    );

    assert.deepEqual(told, ['arm-near']);
  });
  test('an obstacle moved where it cannot stand stays where it was', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const { hub } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );
    const at = centre(a);
    const crate = (x: number, z: number): Obstacle => {
      return {
        id: 'crate',
        shape: 'block',
        min: { x: x - 0.3, y: 0, z: z - 0.3 },
        max: { x: x + 0.3, y: 0.9, z: z + 0.3 },
      };
    };
    const free = crate(at.x - 1.5, at.z - 1.5);

    hub.block([free], false);
    hub.block([crate(at.x, at.z)], true);
    assert.deepEqual(hub.obstacles(), [free], 'not onto the arm');

    hub.block([crate(100, 0)], true);
    assert.deepEqual(hub.obstacles(), [free], 'not off the floor');

    const wide = { ...free, max: { ...free.max, x: free.min.x + 4 } };

    hub.block([wide], true);
    assert.deepEqual(hub.obstacles(), [free], 'not wider than its limit');

    const moved = crate(at.x - 1.6, at.z - 1.6);

    hub.block([moved], true);
    assert.deepEqual(hub.obstacles(), [moved], 'anywhere free');
  });
});

describe('the hub, changed while it runs', () => {
  const a = { q: 0, r: 0 };
  const b = neighbour(a, 0);
  const cells = [
    { hex: a, arm: 'arm-a' },
    { hex: b, arm: 'arm-b' },
  ];
  const line = { id: 'line', cells: [a, b] };
  const second = {
    ...one(b, a),
    id: 'p2',
    at: { parent: a, slot: 4 as const },
    queue: ['c2'],
    cases: [{ ...one(b, a).cases[0], id: 'c2' }],
  };
  const claimed = (hub: ReturnType<typeof build>['hub'], id: string) => {
    return hub.board.targets().find((target) => {
      return target.id === id;
    })?.claimed;
  };
  const running = (hub: ReturnType<typeof build>['hub'], arm: string) => {
    return [...hub.stations.values()].some(({ id }) => {
      return id === arm;
    });
  };

  test('a station added beside a running arm gets its layout, and the arm shares that side', () => {
    const { hub, log, run } = build([cells[0]], []);
    const lines: string[] = [];

    hub.place(one(a, a));
    run(60, () => {
      return claimed(hub, 'p1') === 'arm-a';
    });

    assert.equal(hub.structure(cells, []), null);
    hub.tick(1);

    const { stations } = hub.layouts();

    assert.deepEqual(
      stations.find(({ arm }) => {
        return arm === 'arm-a';
      })?.layout.shared,
      [0]
    );
    assert.ok(running(hub, 'arm-b'));

    run(60, () => {
      lines.push(...log());

      return lines.some((each) => {
        return each.includes('received');
      });
    });
    assert.ok(
      lines.some((each) => {
        return each.includes('received');
      }),
      lines.join('\n')
    );
  });

  test('a station taken off takes no new pallet, finishes the one it works, then goes with its pallets', () => {
    const { hub, log, run } = build(cells, [line]);
    const lines: string[] = [];

    hub.place(one(b, a));
    run(60, () => {
      return claimed(hub, 'p1') === 'arm-a';
    });

    assert.equal(hub.structure([cells[1]], [line]), null);
    hub.place(second);
    run(120, () => {
      lines.push(...log());

      return (
        !running(hub, 'arm-a') &&
        lines.some((each) => {
          return each.startsWith('arm-b: arrived c1');
        })
      );
    });

    assert.ok(!running(hub, 'arm-a'), lines.join('\n'));
    assert.ok(
      lines.some((each) => {
        return each.startsWith('arm-b: arrived c1');
      }),
      lines.join('\n')
    );
    assert.ok(
      !lines.some((each) => {
        return each.startsWith('arm-a: claimed p2');
      }),
      lines.join('\n')
    );
    assert.deepEqual(hub.board.targets(), []);
    assert.deepEqual(
      hub.layouts().stations.map(({ arm }) => {
        return arm;
      }),
      ['arm-b']
    );
  });

  test('a belt taken off loads nothing more, carries what rides it to its end, then goes', () => {
    const { hub, log, run } = build(cells, [line]);
    const lines: string[] = [];

    hub.place(one(b, a));
    run(60, () => {
      return (hub.riders.get('line')?.length ?? 0) > 0;
    });

    assert.equal(hub.structure(cells, []), null);
    hub.place(second);
    run(60, () => {
      lines.push(...log());

      return !hub.layouts().lines.length;
    });

    assert.equal(hub.layouts().lines.length, 0, lines.join('\n'));
    assert.ok(
      lines.some((each) => {
        return each.startsWith('arm-b: arrived c1');
      }),
      lines.join('\n')
    );
    assert.equal(claimed(hub, 'p2'), null);
    hub.tick(1);

    const { stations } = hub.layouts();

    assert.ok(
      stations.every(({ layout }) => {
        return !layout.belts.length;
      })
    );
    assert.ok(
      stations.every(({ layout }) => {
        return layout.buffer;
      })
    );
  });

  test('refuses taking off the arm at the end of a belt, and keeps the floor as it was', () => {
    const { hub } = build(cells, [line]);
    const laid = hub.laid();

    assert.equal(hub.structure([cells[0]], [line]), 'end_arm');
    assert.equal(hub.laid(), laid);
    assert.ok(running(hub, 'arm-b'));
  });

  test('refuses moving the end of a belt', () => {
    const { hub } = build(cells, [line]);

    assert.equal(
      hub.structure([...cells, { hex: neighbour(b, 1), arm: 'arm-c' }], [line]),
      'end_fixed'
    );
  });

  test('refuses a station on a cell whose arm is still finishing its work', () => {
    const { hub, run } = build(cells, [line]);

    hub.place(one(b, a));
    run(60, () => {
      return claimed(hub, 'p1') === 'arm-a';
    });

    assert.equal(hub.structure([cells[1]], [line]), null);
    assert.equal(hub.structure(cells, [line]), 'finishing');
  });

  test('refuses a belt over a pallet', () => {
    const c = neighbour(a, 2);
    const { hub, run } = build([cells[0]], []);

    hub.place(one(a, a));
    run(60, () => {
      return claimed(hub, 'p1') === 'arm-a';
    });

    assert.equal(
      hub.structure(
        [cells[0], { hex: c, arm: 'arm-c' }],
        [{ id: 'line', cells: [a, c] }]
      ),
      'slot_taken'
    );
  });

  test('a belt taken off with its end arm delivers what rides it, then both go', () => {
    const { hub, log, run } = build(cells, [line]);
    const lines: string[] = [];

    hub.place(one(b, a));
    run(60, () => {
      return (hub.riders.get('line')?.length ?? 0) > 0;
    });

    assert.equal(hub.structure([cells[0]], []), null);
    run(60, () => {
      lines.push(...log());

      return !running(hub, 'arm-b');
    });

    assert.ok(!running(hub, 'arm-b'), lines.join('\n'));
    assert.ok(
      lines.some((each) => {
        return each.startsWith('arm-b: arrived c1');
      }),
      lines.join('\n')
    );
    assert.equal(hub.layouts().lines.length, 0);
  });

  test('a redrawn belt waits for the old one and its end arm to go', () => {
    const { hub, run } = build(cells, [line]);

    hub.place(one(b, a));
    run(60, () => {
      return (hub.riders.get('line')?.length ?? 0) > 0;
    });

    assert.equal(hub.structure([cells[0]], []), null);
    assert.equal(
      hub.structure(
        [cells[0], { hex: b, arm: 'arm-e' }],
        [{ id: 'line-2', cells: [a, b] }]
      ),
      'finishing'
    );
  });

  test("the page checks an edit with the hub's rules, from what the hub reports", () => {
    const { hub } = build(cells, [line]);
    const { lines, structure } = hub.layouts();
    const current = { ...structure, floor: lines };

    assert.equal(
      rules(
        current,
        [...cells, { hex: neighbour(b, 1), arm: 'arm-c' }],
        [line]
      ),
      'end_fixed'
    );
    assert.equal(
      rules(
        current,
        [...cells, { hex: neighbour(a, 3), arm: 'arm-c' }],
        [line]
      ),
      null
    );
  });

  test('a pallet whose belt is taken off is bound for its own cell in the same step', () => {
    const { hub, log, run } = build(cells, [line]);
    const lines: string[] = [];

    hub.place(second);

    assert.equal(hub.structure([cells[0]], []), null);
    assert.deepEqual(
      hub.board.targets().find(({ id }) => {
        return id === 'p2';
      })?.to,
      a
    );

    run(10, () => {
      lines.push(...log());

      return false;
    });

    assert.ok(
      !lines.some((each) => {
        return each.includes('unrouted') || each.includes('no_belt');
      }),
      lines.join('\n')
    );
  });

  test('a pallet bound for its own cell is bound down the belt its arm starts loading', () => {
    const { hub } = build(cells, []);
    const bound = () => {
      return hub.board.targets().find(({ id }) => {
        return id === 'p1';
      })?.to;
    };

    hub.place(one(a, a));

    assert.deepEqual(bound(), a);
    assert.equal(hub.structure(cells, [line]), null);
    assert.deepEqual(bound(), b);
  });

  test('a pallet placed bound for its own cell while its arm loads a belt is bound down the belt', () => {
    const { hub } = build(cells, [line]);

    hub.place(one(a, a));

    assert.deepEqual(hub.board.targets()[0].to, b);
  });

  test('a station taken off takes the pallet on its slot facing a neighbour, since only its own arm works it (D171)', () => {
    const { hub, run } = build(cells, []);

    hub.place({
      ...one(a, a),
      id: 'facing',
      at: { parent: a, slot: 0 },
      queue: [],
    });

    assert.equal(hub.structure([cells[1]], []), null);

    run(30, () => {
      return !running(hub, 'arm-a');
    });

    assert.ok(!running(hub, 'arm-a'));
    assert.deepEqual(hub.board.targets(), []);
  });

  test("a station taken off takes its own pallets with it, and the neighbour's on the slot facing it stays", () => {
    const { hub, run } = build(cells, []);

    hub.place({
      ...one(a, a),
      id: 'facing',
      at: { parent: a, slot: 0 },
      queue: [],
    });
    hub.place({
      ...one(b, b),
      id: 'own',
      at: { parent: b, slot: 0 },
      queue: [],
      cases: [{ ...one(b, b).cases[0], id: 'c3' }],
    });

    assert.equal(hub.structure([cells[0]], []), null);

    run(30, () => {
      return !running(hub, 'arm-b');
    });

    assert.ok(!running(hub, 'arm-b'));
    assert.deepEqual(
      hub.board.targets().map(({ id }) => {
        return id;
      }),
      ['facing']
    );
  });

  test('a pallet deleted while an arm works it takes no new case, finishes the one under way, then goes', () => {
    const { hub, log, run } = build(cells, [line]);
    const lines: string[] = [];
    const [bottom] = one(b, a).cases;

    hub.place({
      ...one(b, a),
      queue: ['c2', 'c1'],
      cases: [
        bottom,
        { ...bottom, id: 'c2', at: { ...bottom.at, y: bottom.at.y + 0.3 } },
      ],
    });
    run(60, () => {
      lines.push(...log());

      return lines.some((each) => {
        return each.startsWith('arm-a: picked');
      });
    });

    hub.remove('p1');
    hub.plan('p1', { queue: ['c2', 'c1'] });

    assert.equal(
      hub.board.targets().find(({ id }) => {
        return id === 'p1';
      })?.leaving,
      true
    );

    run(120, () => {
      lines.push(...log());

      return !hub.board.targets().length;
    });

    assert.deepEqual(hub.board.targets(), [], lines.join('\n'));
    assert.equal(
      lines.filter((each) => {
        return each.startsWith('arm-a: picked');
      }).length,
      1,
      lines.join('\n')
    );
    assert.ok(
      lines.some((each) => {
        return each === 'arm-a: set_down_belt c2';
      }),
      lines.join('\n')
    );
  });

  test('moves pallets round a cell together, each to its new place', () => {
    const a = { q: 0, r: 0 };
    const { hub } = build([{ hex: a, arm: 'arm-a' }], []);
    const at = (slot: 0 | 1 | 2 | 3 | 4 | 5) => {
      return {
        ...one(a, a),
        id: `p${slot}`,
        queue: [],
        at: { parent: a, slot },
      };
    };

    hub.place(at(2));
    hub.place(at(3));

    assert.equal(
      hub.move([
        { from: 'p3', target: at(4) },
        { from: 'p2', target: at(3) },
      ]),
      null
    );
    assert.deepEqual(
      hub.board
        .targets()
        .map(({ id }) => {
          return id;
        })
        .sort(),
      ['p3', 'p4']
    );
  });

  test('moves no pallet when one new place is taken, and none with cases queued', () => {
    const a = { q: 0, r: 0 };
    const { hub } = build([{ hex: a, arm: 'arm-a' }], []);
    const at = (slot: 0 | 1 | 2 | 3 | 4 | 5) => {
      return {
        ...one(a, a),
        id: `p${slot}`,
        queue: [],
        at: { parent: a, slot },
      };
    };
    const ids = () => {
      return hub.board
        .targets()
        .map(({ id }) => {
          return id;
        })
        .sort();
    };

    hub.place(at(2));
    hub.place(at(3));
    assert.equal(hub.place({ ...at(0), queue: ['c1'] }), null);

    assert.equal(hub.move([{ from: 'p2', target: at(3) }]), 'slot_taken');
    assert.deepEqual(ids(), ['p0', 'p2', 'p3']);
    assert.equal(hub.move([{ from: 'p0', target: at(4) }]), 'working');
    assert.deepEqual(ids(), ['p0', 'p2', 'p3']);
  });

  test('refuses swapping a belt a case is set aside for, and keeps the floor as it was', () => {
    const c = neighbour(a, 1);
    const { hub, run } = build(cells, [line]);

    hub.place(one(b, a));
    run(60, () => {
      return claimed(hub, 'p1') === 'arm-a';
    });

    const laid = hub.laid();

    assert.equal(
      hub.redraw(
        'line',
        { id: 'turned', cells: [a, c] },
        { hex: c, arm: 'arm-c' }
      ),
      'carrying'
    );
    assert.equal(hub.laid(), laid);
    assert.deepEqual(hub.layouts().structure.lines, [line]);
    assert.ok(running(hub, 'arm-b'));
    assert.ok(!running(hub, 'arm-c'));
  });

  test('puts the old belt back when the new one is refused', () => {
    const { hub } = build(cells, [line]);

    assert.equal(
      hub.redraw(
        'line',
        { id: 'turned', cells: [b, a] },
        { hex: a, arm: 'arm-c' }
      ),
      'cell_shared'
    );
    assert.deepEqual(hub.layouts().structure.lines, [line]);
    assert.ok(running(hub, 'arm-b'));
    assert.ok(!running(hub, 'arm-c'));
  });

  test('swaps a clear belt and its end arm for the new ones in one step', () => {
    const c = neighbour(a, 1);
    const { hub } = build(cells, [line]);

    assert.equal(
      hub.redraw(
        'line',
        { id: 'turned', cells: [a, c] },
        { hex: c, arm: 'arm-c' }
      ),
      null
    );

    const { structure } = hub.layouts();

    assert.deepEqual(structure.lines, [{ id: 'turned', cells: [a, c] }]);
    assert.deepEqual(structure.cells, [cells[0], { hex: c, arm: 'arm-c' }]);
    assert.equal(
      structure.leaving.cells.size + structure.leaving.lines.size,
      0
    );
    assert.ok(!running(hub, 'arm-b'));
    assert.ok(running(hub, 'arm-c'));
  });
});

describe('the hub, moving what stands on the floor (D121, D125)', () => {
  const a = { q: 0, r: 0 };
  const b = neighbour(a, 0);
  const far = { q: -3, r: 0 };
  const pallet = (slot: Side, parent: Hex = a) => {
    const at = { parent, slot };

    return {
      ...one(parent, parent),
      id: childIndex(at),
      at,
      queue: [],
      count: 4,
    };
  };
  const ids = (hub: ReturnType<typeof build>['hub']) => {
    return hub.board
      .targets()
      .map(({ id }) => {
        return id;
      })
      .sort();
  };
  const pick = (hub: ReturnType<typeof build>['hub']) => {
    const { cells, lines } = hub.layouts().structure;

    return { cells, lines };
  };
  const arm = (hub: ReturnType<typeof build>['hub'], id: string) => {
    return [...hub.stations.values()].find((one) => {
      return one.id === id;
    })!;
  };

  test('an arm whose pallet has a case queued stays, with its unit (D164)', () => {
    const { hub } = build([{ hex: a, arm: 'arm-a' }], []);
    const queued = pallet(2);

    hub.place({ ...queued, queue: [queued.cases[0].id] });

    assert.equal(
      hub.relocate({ kind: 'arm', id: 'arm-a', to: far }),
      'working'
    );
    assert.deepEqual(ids(hub), [queued.id]);
  });

  test('moves an arm to a free cell with its pallets, each on the same side under its new slot, carrying the slot its pile came from until it is back there', () => {
    const { hub } = build([{ hex: a, arm: 'arm-a' }], []);

    hub.place(pallet(2));

    assert.equal(hub.relocate({ kind: 'arm', id: 'arm-a', to: far }), null);

    const [moved] = hub.board.targets();

    assert.equal(moved.id, childIndex({ parent: far, slot: 2 }));
    assert.deepEqual(moved.to, far);
    assert.deepEqual(moved.cases, pallet(2).cases);
    assert.equal(moved.seed, pallet(2).id);
    assert.equal(moved.count, 4);
    assert.deepEqual(hub.layouts().structure.cells, [
      { hex: far, arm: 'arm-a' },
    ]);
    assert.deepEqual(arm(hub, 'arm-a').hex, far);

    assert.equal(hub.relocate({ kind: 'arm', id: 'arm-a', to: a }), null);
    assert.equal(hub.board.targets()[0].id, pallet(2).id);
    assert.equal(hub.board.targets()[0].seed, undefined);
  });

  test('an arm with a case from its pallet in its grip stays, and carries on with it (D164)', () => {
    const { hub, log, run } = build([{ hex: a, arm: 'arm-a' }], []);
    const lines: string[] = [];

    hub.place(one(a, a));
    run(60, () => {
      return arm(hub, 'arm-a').snapshot().holding !== null;
    });

    assert.equal(
      hub.relocate({ kind: 'arm', id: 'arm-a', to: far }),
      'working'
    );
    assert.deepEqual(arm(hub, 'arm-a').hex, a);

    run(60, () => {
      lines.push(...log());

      return lines.some((line) => {
        return line === 'arm-a: received c1';
      });
    });

    assert.ok(
      lines.some((line) => {
        return line === 'arm-a: received c1';
      }),
      lines.join('\n')
    );
  });

  test('moves an arm that loads a belt with the belt, its end arm and their pallets by one offset, the arm carrying on', () => {
    const to = { q: far.q - a.q, r: far.r - a.r };
    const moved = (hex: Hex) => {
      return { q: hex.q + to.q, r: hex.r + to.r };
    };
    const { hub, log, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );
    const lines: string[] = [];

    hub.place({ ...one(b, a), queue: [] });
    hub.place(pallet(0, b));

    assert.equal(hub.relocate({ kind: 'arm', id: 'arm-a', to: far }), null);
    assert.deepEqual(pick(hub), {
      cells: [
        { hex: far, arm: 'arm-a' },
        { hex: moved(b), arm: 'arm-b' },
      ],
      lines: [{ id: 'line', cells: [far, moved(b)] }],
    });
    assert.deepEqual(
      ids(hub),
      [
        childIndex({ parent: far, slot: 3 }),
        childIndex({ parent: moved(b), slot: 0 }),
      ].sort()
    );
    assert.deepEqual(
      hub.board.targets().find(({ at }) => {
        return at.slot === 3;
      })?.to,
      moved(b)
    );
    assert.deepEqual(arm(hub, 'arm-b').hex, moved(b));

    hub.plan(childIndex({ parent: far, slot: 3 }), { queue: ['c1'] });
    run(60, () => {
      lines.push(...log());

      return lines.some((line) => {
        return line.startsWith('arm-b: arrived c1');
      });
    });

    assert.ok(
      lines.some((line) => {
        return line.startsWith('arm-b: arrived c1');
      }),
      lines.join('\n')
    );
  });

  test("refuses moving the arm at a belt's end, and keeps the floor as it was", () => {
    const cells = [
      { hex: a, arm: 'arm-a' },
      { hex: b, arm: 'arm-b' },
    ];
    const { hub } = build(cells, [{ id: 'line', cells: [a, b] }]);
    const laid = hub.laid();

    assert.equal(
      hub.relocate({ kind: 'arm', id: 'arm-b', to: far }),
      'end_arm'
    );
    assert.equal(hub.laid(), laid);
    assert.deepEqual(hub.layouts().structure.cells, cells);
  });

  test('an arm moved takes every other arm that loads its belt with it', () => {
    const c = neighbour(b, 0);
    const cells = [
      { hex: a, arm: 'arm-a' },
      { hex: b, arm: 'arm-b' },
      { hex: c, arm: 'arm-c' },
    ];
    const { hub } = build(cells, [{ id: 'line', cells: [a, b, c] }]);

    assert.equal(hub.relocate({ kind: 'arm', id: 'arm-a', to: far }), null);
    assert.deepEqual(
      hub.layouts().structure.cells,
      cells.map(({ arm, hex }) => {
        return { hex: { q: hex.q + far.q - a.q, r: hex.r + far.r - a.r }, arm };
      })
    );
  });

  test('refuses moving a unit while its pallet is worked, the arm keeping it till its case has ridden the belt (D164)', () => {
    const cells = [
      { hex: a, arm: 'arm-a' },
      { hex: b, arm: 'arm-b' },
    ];
    const line = { id: 'line', cells: [a, b] };
    const { hub, run } = build(cells, [line]);

    hub.place(one(b, a));
    run(60, () => {
      return hub.board.targets()[0].claimed === 'arm-a';
    });

    assert.equal(
      hub.relocate({ kind: 'belt', id: 'line', to: far }),
      'working'
    );

    run(60, () => {
      return (hub.riders.get('line')?.length ?? 0) > 0;
    });

    assert.equal(
      hub.relocate({ kind: 'arm', id: 'arm-a', to: far }),
      'working'
    );
    assert.deepEqual(pick(hub), { cells, lines: [line] });
  });

  test('refuses moving an arm onto a station or under an obstacle', () => {
    const { hub } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      []
    );
    const at = centre(far);

    assert.equal(
      hub.relocate({ kind: 'arm', id: 'arm-a', to: b }),
      'cell_shared'
    );

    hub.block(
      [
        {
          id: 'crate',
          shape: 'block',
          min: { x: at.x - 0.3, y: 0, z: at.z - 0.3 },
          max: { x: at.x + 0.3, y: 1, z: at.z + 0.3 },
        },
      ],
      false
    );

    assert.equal(
      hub.relocate({ kind: 'arm', id: 'arm-a', to: far }),
      'blocked'
    );
    assert.deepEqual(arm(hub, 'arm-a').hex, a);
  });

  test("refuses moving an arm past a belt's end, or where its pallet would stand on another", () => {
    const c = { q: 0, r: 3 };
    const { hub } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
        { hex: c, arm: 'arm-c' },
        { hex: far, arm: 'arm-f' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );

    hub.place(pallet(0, c));
    hub.place(pallet(3, far));

    assert.equal(
      hub.relocate({ kind: 'arm', id: 'arm-c', to: neighbour(b, 1) }),
      'end_fixed'
    );
    assert.equal(
      hub.relocate({ kind: 'arm', id: 'arm-c', to: neighbour(far, 3) }),
      'slot_taken'
    );
    assert.deepEqual(
      ids(hub),
      [
        childIndex({ parent: far, slot: 3 }),
        childIndex({ parent: c, slot: 0 }),
      ].sort()
    );
    assert.deepEqual(arm(hub, 'arm-c').hex, c);
  });

  test('moves one pallet to a free slot of another arm, keeping its count', () => {
    const { hub } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: far, arm: 'arm-f' },
      ],
      []
    );

    hub.place(pallet(2));

    assert.equal(
      hub.move([{ from: pallet(2).id, target: pallet(4, far) }]),
      null
    );
    assert.deepEqual(ids(hub), [pallet(4, far).id]);
    assert.equal(hub.board.targets()[0].count, 4);
  });

  test('refuses moving a pallet an arm works or that is leaving', () => {
    const { hub, run } = build([{ hex: a, arm: 'arm-a' }], []);

    hub.place(one(a, a));
    run(60, () => {
      return hub.board.targets()[0].claimed === 'arm-a';
    });

    assert.equal(hub.move([{ from: 'p1', target: pallet(4) }]), 'working');

    hub.remove('p1');

    assert.equal(hub.move([{ from: 'p1', target: pallet(4) }]), 'working');
    assert.deepEqual(ids(hub), ['p1']);
  });

  test('moves a belt to a new start with its unit, its side and length kept', () => {
    const c = neighbour(a, 5);
    const d = neighbour(c, 0);
    const { hub } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );

    hub.place({ ...one(b, a), queue: [] });

    assert.equal(hub.relocate({ kind: 'belt', id: 'line', to: c }), null);
    assert.deepEqual(pick(hub), {
      cells: [
        { hex: c, arm: 'arm-a' },
        { hex: d, arm: 'arm-b' },
      ],
      lines: [{ id: 'line', cells: [c, d] }],
    });
    assert.deepEqual(hub.board.targets()[0].to, d);
  });

  test('a belt moved takes every arm that loads it', () => {
    const c = neighbour(b, 0);
    const to = neighbour(far, 2);
    const moved = (hex: Hex) => {
      return { q: hex.q + to.q - a.q, r: hex.r + to.r - a.r };
    };
    const { hub } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
        { hex: c, arm: 'arm-c' },
      ],
      [{ id: 'line', cells: [a, b, c] }]
    );

    assert.equal(hub.relocate({ kind: 'belt', id: 'line', to }), null);
    assert.deepEqual(
      hub.layouts().structure.cells,
      [a, b, c].map((hex, at) => {
        return { hex: moved(hex), arm: ['arm-a', 'arm-b', 'arm-c'][at] };
      })
    );
  });

  test('refuses moving a unit where a cell of it is taken, and keeps it where it was', () => {
    const c = neighbour(b, 0);
    const cells = [
      { hex: a, arm: 'arm-a' },
      { hex: b, arm: 'arm-b' },
      { hex: c, arm: 'arm-c' },
    ];
    const line = { id: 'line', cells: [a, b] };
    const { hub } = build(cells, [line]);
    const laid = hub.laid();

    assert.equal(
      hub.relocate({ kind: 'belt', id: 'line', to: b }),
      'cell_shared'
    );
    assert.equal(
      hub.relocate({ kind: 'arm', id: 'arm-a', to: b }),
      'cell_shared'
    );
    assert.equal(hub.laid(), laid);
    assert.deepEqual(pick(hub), { cells, lines: [line] });
  });

  test("an arm on its own moved across a belt from its loaders loads the belt, its pallet bound for the belt's end", () => {
    const along = Array.from({ length: 8 }, (_, q) => {
      return { q, r: 0 };
    });
    const lone = { q: 5, r: 2 };
    const across = { q: 4, r: -1 };
    const floor = (slot: Side) => {
      const { hub } = build(
        [
          { hex: along[0], arm: 'arm-0' },
          { hex: along[1], arm: 'arm-1' },
          { hex: along[2], arm: 'arm-2' },
          { hex: along[7], arm: 'arm-end' },
          { hex: lone, arm: 'arm-lone' },
        ],
        [{ id: 'line', cells: along }]
      );

      assert.equal(hub.place({ ...pallet(slot, lone), to: lone }), null);

      return hub;
    };
    const hub = floor(0);

    assert.equal(
      hub.relocate({ kind: 'arm', id: 'arm-lone', to: across }),
      null
    );
    assert.deepEqual(arm(hub, 'arm-lone').hex, across);
    assert.deepEqual(hub.board.targets()[0].to, along[7]);
    // A pallet on the side facing the belt would stand under it there.
    assert.equal(
      floor(4).relocate({ kind: 'arm', id: 'arm-lone', to: across }),
      'slot_taken'
    );
  });
});

describe('the hub, each pile held by the arm whose slot it stands on (D178)', () => {
  const a = { q: 0, r: 0 };
  const far = { q: -3, r: 0 };
  const idle = (parent: Hex, slot: Side, ids: string[]) => {
    const at = { parent, slot };

    return {
      id: childIndex(at),
      at,
      to: parent,
      queue: [],
      count: ids.length,
      cases: ids.map((id, index) => {
        return {
          id,
          mass: 5,
          size: [0.5, 0.3, 0.4] as [number, number, number],
          at: { x: 0, y: 0.294 + index * 0.3, z: 0 },
          yaw: 0,
        };
      }),
    };
  };
  const held = (hub: ReturnType<typeof build>['hub'], id: string) => {
    return Object.keys(
      [...hub.stations.values()]
        .find((one) => {
          return one.id === id;
        })!
        .snapshot().cases
    ).sort();
  };

  test('an arm holds the pile of a pallet on its slot with nothing queued, and lets it go when the pallet is deleted', () => {
    const { hub } = build([{ hex: a, arm: 'arm-a' }], []);
    const pallet = idle(a, 2, ['c1', 'c2']);

    hub.place(pallet);
    hub.tick(1);

    assert.deepEqual(held(hub, 'arm-a'), ['c1', 'c2']);
    assert.equal(hub.board.targets()[0].claimed, null);

    hub.remove(pallet.id);
    hub.tick(1);

    assert.deepEqual(held(hub, 'arm-a'), []);
  });

  test('a pile set anew where it stands, as by typing its count, takes the place of the one its arm holds', () => {
    const { hub } = build([{ hex: a, arm: 'arm-a' }], []);

    hub.place(idle(a, 2, ['c1', 'c2']));
    hub.tick(1);
    hub.place(idle(a, 2, ['c3']));
    hub.tick(1);

    assert.deepEqual(held(hub, 'arm-a'), ['c3']);
  });

  test("a pallet moved to another arm's slot takes its pile from one arm to the other", () => {
    const { hub } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: far, arm: 'arm-f' },
      ],
      []
    );
    const pallet = idle(a, 2, ['c1', 'c2']);

    hub.place(pallet);
    hub.tick(1);
    hub.move([{ from: pallet.id, target: idle(far, 4, ['c1', 'c2']) }]);
    hub.tick(1);

    assert.deepEqual(held(hub, 'arm-a'), []);
    assert.deepEqual(held(hub, 'arm-f'), ['c1', 'c2']);
  });
});

describe('the hub, sending each world the cases other worlds hold within its reach (D178)', () => {
  const a = { q: 0, r: 0 };
  const b = neighbour(a, 0);
  const far = { q: -3, r: 0 };
  /** What the hub last sent each arm's world of the cases others hold, by arm. */
  const watch = (hub: ReturnType<typeof build>['hub']) => {
    const sent = new Map<string, Other[]>();

    hub.stations.forEach((station) => {
      const own = station.tick;

      station.tick = (input, answered) => {
        if (input.others) {
          sent.set(station.id, input.others.cases);
        }

        own(input, answered);
      };
    });

    return sent;
  };
  const ids = (cases: Other[] = []) => {
    return cases
      .map(({ id }) => {
        return id;
      })
      .sort();
  };

  test("a pile one arm holds stands still in its neighbour's world, where it stands on the floor, and in no world out of reach", () => {
    const { hub } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
        { hex: far, arm: 'arm-f' },
      ],
      []
    );
    const sent = watch(hub);
    const at = { parent: a, slot: 0 as const };

    hub.place({
      id: childIndex(at),
      at,
      to: a,
      queue: [],
      count: 2,
      cases: ['c1', 'c2'].map((id, index) => {
        return {
          id,
          mass: 5,
          size: [0.5, 0.3, 0.4] as [number, number, number],
          at: { x: 0, y: 0.294 + index * 0.3, z: 0 },
          yaw: 0,
        };
      }),
    });
    hub.tick(1);
    hub.tick(1);
    hub.tick(1);

    const there = sent.get('arm-b') ?? [];
    const pallet = childCentre(at);
    const base = centre(b);

    assert.deepEqual(ids(there), ['c1', 'c2']);
    assert.ok(
      there.every(({ resting }) => {
        return resting;
      }),
      'standing still'
    );
    assert.ok(
      Math.hypot(
        there[0].at.x - (pallet.x - base.x),
        there[0].at.z - (pallet.z - base.z)
      ) < 0.01,
      'where its pallet stands'
    );
    assert.deepEqual(ids(sent.get('arm-a')), []);
    assert.deepEqual(ids(sent.get('arm-f')), []);
  });

  test('a case riding a belt is sent, as one that moves, to each world it comes within reach of', () => {
    const { hub, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );
    const sent = watch(hub);
    const rides = () => {
      return hub.riders.get('line')!.some(({ id }) => {
        return id === 'c1';
      });
    };
    const shown = (arm: string) => {
      return sent.get(arm)?.find(({ id }) => {
        return id === 'c1';
      });
    };

    hub.place(one(b, a));
    run(60, rides);
    hub.tick(8);

    assert.equal(shown('arm-a')?.resting, false, 'the arm that set it down');

    run(60, () => {
      return shown('arm-b') !== undefined || !rides();
    });

    assert.equal(shown('arm-b')?.resting, false, 'the arm it rides to');
  });

  test('a case set on a belt rides once it has come to rest there, not in the tick it was set down, from where its world has it', () => {
    const { hub, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );
    let tick = 0;
    let down = -1;
    let rode = -1;

    hub.place(one(b, a));
    run(60, () => {
      tick += 1;
      hub.drain().forEach(({ event }) => {
        if (event.type === 'note' && event.key === 'set_down_belt') {
          down = tick;
        }

        if (event.type === 'placed') {
          rode = tick;
        }
      });

      return rode >= 0;
    });
    assert.ok(down >= 0, 'the arm never set the case on the belt');
    assert.ok(
      rode > down,
      `set down in tick ${down}, riding from tick ${rode}`
    );

    const [rider] = hub.riders.get('line')!;

    assert.ok(rider, 'the case is not on the belt');
    assert.ok(
      Math.abs(rider.lateral) < 0.02,
      `it rides ${rider.lateral} m right of the belt's middle`
    );
  });

  test('a rider that came to rest closer than its room behind another waits where it is, never carried back', () => {
    const { hub } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );
    const found = hub.layouts().lines[0];
    const own = one(b, a).cases[0];
    const rider = (id: string, at: number) => {
      return {
        id,
        own: { ...own, id },
        belt: 'line',
        at,
        lateral: 0,
        yaw: 0,
        to: b,
      };
    };
    const back = rider('back', found.start + 0.7);

    hub.riders.get('line')!.push(rider('front', found.start + 1), back);

    for (let tick = 0; tick < 10; tick += 1) {
      const was = back.at;

      hub.tick(8);
      assert.ok(back.at >= was, `carried back from ${was} to ${back.at}`);
    }
  });
});

describe('the hub, keeping obstacles clear of everything (D166)', () => {
  const a = { q: 0, r: 0 };
  const crate = (id: string, { x, z }: { x: number; z: number }): Obstacle => {
    return {
      id,
      shape: 'block',
      min: { x: x - 0.2, y: 0, z: z - 0.2 },
      max: { x: x + 0.2, y: 1, z: z + 0.2 },
    };
  };
  const at = (slot: 2 | 3 | 4) => {
    return {
      ...one(a, a),
      id: `p${slot}`,
      queue: [],
      at: { parent: a, slot },
    };
  };
  const ids = (hub: ReturnType<typeof build>['hub']) => {
    return hub.board
      .targets()
      .map(({ id }) => {
        return id;
      })
      .sort();
  };

  test('refuses a pallet placed or moved into an obstacle, and keeps the board as it was', () => {
    const { hub } = build([{ hex: a, arm: 'arm-a' }], []);

    hub.block([crate('crate', childCentre(at(3).at))], false);

    assert.equal(hub.place(at(3)), 'blocked');
    assert.equal(hub.place(at(2)), null);
    assert.equal(hub.move([{ from: 'p2', target: at(3) }]), 'blocked');
    assert.deepEqual(ids(hub), ['p2']);
  });

  test("an obstacle already over a pallet doesn't stop a change that puts nothing in it", () => {
    const { hub } = build([{ hex: a, arm: 'arm-a' }], []);

    hub.place(at(2));
    hub.block([crate('crate', childCentre(at(2).at))], false);

    assert.equal(hub.place(at(3)), null);
    assert.equal(hub.move([{ from: 'p2', target: at(4) }]), null);
    assert.deepEqual(ids(hub), ['p3', 'p4']);
  });

  test("refuses a belt laid through an obstacle, though the obstacle stands over no cell's middle", () => {
    const b = neighbour(a, 0);
    const cells = [
      { hex: a, arm: 'arm-a' },
      { hex: b, arm: 'arm-b' },
    ];
    const line = { id: 'line', cells: [a, b] };
    const [laid] = lines.floor({ cells, lines: [line] });
    const { hub } = build(cells, []);

    hub.block(
      [crate('crate', onLine(laid, (laid.start + laid.end) / 2))],
      false
    );

    assert.equal(hub.structure(cells, [line]), 'blocked');

    hub.block([], false);

    assert.equal(hub.structure(cells, [line]), null);
  });

  test('refuses moving an arm whose pallet would land in an obstacle, and keeps the floor as it was', () => {
    const far = { q: 0, r: 3 };
    const { hub } = build([{ hex: a, arm: 'arm-a' }], []);

    hub.place(at(3));
    hub.block([crate('crate', childCentre({ parent: far, slot: 3 }))], false);

    assert.equal(
      hub.relocate({ kind: 'arm', id: 'arm-a', to: far }),
      'blocked'
    );
    assert.deepEqual(ids(hub), ['p3']);
    assert.deepEqual(hub.board.targets()[0].at.parent, a);
  });
});

describe('the hub, keeping each buffer where a floor rebuilt from the draft puts it (D168)', () => {
  const a = { q: 0, r: 0 };
  const lone = [{ hex: a, arm: 'arm-a' }];
  const sideOf = ({ hub }: ReturnType<typeof build>) => {
    const { layout } = hub.layouts().stations.find(({ arm }) => {
      return arm === 'arm-a';
    })!;

    return SIDES.find((side) => {
      return on(layout.buffer, side);
    })!;
  };
  const beside = (side: Side) => {
    return [...lone, { hex: neighbour(a, side), arm: 'arm-b' }];
  };

  test('moves a buffer that an arm added beside it faces to where a rebuild puts it', () => {
    const built = build(lone, []);
    const was = sideOf(built);

    assert.equal(built.hub.structure(beside(was), []), null);
    built.hub.tick(1);
    assert.notEqual(sideOf(built), was);
    assert.equal(sideOf(built), sideOf(build(beside(was), [])));
  });

  test('refuses an arm whose neighbour would move its buffer onto a pallet', () => {
    const built = build(lone, []);
    const was = sideOf(built);
    const to = sideOf(build(beside(was), []));

    built.hub.place({ ...one(a, a), at: { parent: a, slot: to }, queue: [] });
    built.run(1, () => {
      return false;
    });

    assert.equal(built.hub.structure(beside(was), []), 'slot_taken');
    assert.equal(sideOf(built), was);
  });

  test('refuses an arm whose neighbour would move its buffer off a case set aside on it', () => {
    const b = neighbour(a, 0);
    const cells = [...lone, { hex: b, arm: 'arm-end' }];
    const line = { id: 'line', cells: [a, b] };
    const built = build(cells, [line]);
    const station = built.hub.stations.get('0,0')!;
    const end = built.hub.stations.get('1,0')!;
    const made = one(b, a);

    built.hub.place({
      ...made,
      queue: ['low'],
      count: 2,
      cases: [
        { ...made.cases[0], id: 'low' },
        {
          ...made.cases[0],
          id: 'top',
          at: { ...made.cases[0].at, y: made.cases[0].at.y + 0.3 },
        },
      ],
    });
    // Till the end arm has set the case down, since a case waiting at the belt's end lies over the end arm's slots.
    built.run(120, () => {
      return (
        !!end.snapshot().cases.low &&
        !end.snapshot().job &&
        !station.snapshot().job
      );
    });
    assert.ok(station.snapshot().cases.top, 'set aside on the buffer');

    const was = sideOf(built);
    assert.equal(
      built.hub.structure(
        [...cells, { hex: neighbour(a, was), arm: 'arm-b' }],
        [line]
      ),
      'slot_taken'
    );
    assert.equal(sideOf(built), was);
  });
});

describe('the hub, with a case waiting at the end of a belt (D172)', () => {
  const a = { q: 0, r: 0 };
  const b = neighbour(a, 0);
  const cells = [
    { hex: a, arm: 'arm-a' },
    { hex: b, arm: 'arm-b' },
  ];
  const line = { id: 'line', cells: [a, b] };

  test('takes a change elsewhere while the case waits for the end arm', () => {
    const { hub, log, run } = build(cells, [line]);
    const lines: string[] = [];

    hub.place(one(b, a));
    run(90, () => {
      lines.push(...log());

      return lines.some((each) => {
        return each.startsWith('arm-b: arrived c1');
      });
    });

    assert.ok(hub.stations.get('1,0')!.snapshot().cases.c1, lines.join('\n'));
    assert.equal(
      hub.structure([...cells, { hex: { q: 0, r: 3 }, arm: 'arm-c' }], [line]),
      null
    );
  });
});

describe('the hub, with people walking the floor (D188)', () => {
  const a = { q: 0, r: 0 };
  const person = (id: string, { x, z }: { x: number; z: number }): Obstacle => {
    return {
      id,
      shape: 'walker',
      min: { x: x - 0.25, y: 0, z: z - 0.25 },
      max: { x: x + 0.25, y: 1.75, z: z + 0.25 },
    };
  };
  const where = (hub: ReturnType<typeof build>['hub'], id: string) => {
    return hub.walkers().find((one) => {
      return one.id === id;
    })!.at;
  };
  const still = ({ run }: ReturnType<typeof build>) => {
    run(1, () => {
      return false;
    });
  };

  test('a walker walks while the floor plays, and stands while it is paused, held or dragged', () => {
    const built = build([{ hex: a, arm: 'arm-a' }], []);
    const { hub, run } = built;
    const put = person('w1', centre(neighbour(a, 3)));

    hub.block([put], false);
    run(2, () => {
      return false;
    });

    const walked = where(hub, 'w1');

    assert.ok(
      Math.hypot(
        walked.x - centre(neighbour(a, 3)).x,
        walked.z - centre(neighbour(a, 3)).z
      ) > 0.5,
      'it walks off from where it was put'
    );
    assert.deepEqual(hub.obstacles(), [put], 'the page keeps where it was put');

    const stands = (stop: () => void, go: () => void, why: string) => {
      const was = { ...where(hub, 'w1') };

      stop();
      still(built);
      assert.deepEqual(where(hub, 'w1'), was, why);
      go();
    };

    stands(
      () => {
        hub.play(false);
      },
      () => {
        hub.play(true);
      },
      'paused, it stands'
    );
    stands(
      () => {
        hub.hold(true);
      },
      () => {
        hub.hold(false);
      },
      'held, it stands'
    );
    stands(
      () => {
        hub.drag('w1');
      },
      () => {
        hub.drag(null);
      },
      'dragged, it stands'
    );

    const dropped = person('w1', centre(neighbour(a, 0)));

    hub.block([dropped], true);
    assert.deepEqual(
      where(hub, 'w1'),
      centre(neighbour(a, 0)),
      'dropped, it stands where it was dropped'
    );
  });

  test('a walker walks out of a unit that starts standing by, and keeps out of it (D187)', () => {
    const c = { q: -4, r: 0 };
    const built = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: c, arm: 'arm-c' },
      ],
      []
    );
    const { hub, run } = built;
    const inside = person('w1', childCentre({ parent: a, slot: 3 }));
    const cell = () => {
      return hex.index(hex.at(where(hub, 'w1')));
    };

    hub.block([inside], false);
    hub.cap(1);
    hub.view(centre(c));
    run(0.1, () => {
      return false;
    });
    assert.deepEqual([...hub.waiting()], ['arm-a'], "arm-a's unit stands by");
    run(3, () => {
      return cell() !== hex.index(a);
    });
    assert.notEqual(cell(), hex.index(a), 'it walks out at once');

    let entered = false;

    run(60, () => {
      entered ||= cell() === hex.index(a);

      return false;
    });
    assert.equal(entered, false, 'and keeps out');
  });

  test('nothing is put or moved onto a walker, and a change that would land on one is refused as blocked (D166)', () => {
    const { hub } = build([{ hex: a, arm: 'arm-a' }], []);
    const slot = { parent: a, slot: 3 as const };
    const free = centre(neighbour(a, 3));
    const crate: Obstacle = {
      id: 'crate',
      shape: 'block',
      min: { x: free.x - 0.3, y: 0, z: free.z - 0.3 },
      max: { x: free.x + 0.3, y: 0.6, z: free.z + 0.3 },
    };
    const walker = person('w1', childCentre(slot));

    hub.play(false);
    hub.block([crate, walker], false);

    assert.equal(
      hub.place({ ...one(a, a), queue: [], at: slot }),
      'blocked',
      'no pallet onto a walker'
    );

    const onto = {
      ...crate,
      min: { ...crate.min, x: walker.min.x, z: walker.min.z },
      max: { ...crate.max, x: walker.min.x + 0.6, z: walker.min.z + 0.6 },
    };

    hub.block([onto, walker], true);
    assert.deepEqual(
      hub.obstacles(),
      [crate, walker],
      'an obstacle moved onto a walker stays where it was'
    );
  });

  test('an arm whose sensors see a walker stops, says so once, and goes on once the walker has gone', () => {
    const { hub, log, run } = build([{ hex: a, arm: 'arm-a' }], []);
    const base = centre(a);
    const pallet = childCentre({ parent: a, slot: 3 });
    const along = { x: pallet.x - base.x, z: pallet.z - base.z };
    const length = Math.hypot(along.x, along.z);
    const spot = (share: number, side: number) => {
      return {
        x: base.x + along.x * share - (along.z / length) * side,
        z: base.z + along.z * share + (along.x / length) * side,
      };
    };
    const lines: string[] = [];

    hub.place(one(a, a));
    hub.block([person('w1', spot(0.6, 0.6))], false);
    hub.drag('w1');
    run(10, () => {
      lines.push(...log());

      return false;
    });
    assert.deepEqual(
      lines.filter((line) => {
        return /walker|received/.test(line);
      }),
      ['arm-a: walker w1'],
      'it stops for the walker and waits'
    );

    hub.block([person('w1', spot(1.6, 1.2))], true);
    run(30, () => {
      lines.push(...log());

      return lines.includes('arm-a: received c1');
    });
    assert.deepEqual(
      lines.filter((line) => {
        return /walker|received/.test(line);
      }),
      ['arm-a: walker w1', 'arm-a: received c1'],
      'once the walker has gone, it takes the case'
    );
  });

  test('a walker set taller or shorter grows where it stands now, keeping where it was put, and a height with no room there stays as it was, as for an obstacle (D188)', () => {
    const { hub, run } = build([{ hex: a, arm: 'arm-a' }], []);
    const { x, z } = centre(neighbour(a, 3));
    const sized = (height: number): Obstacle => {
      const half = (height * 0.25) / 1.75;

      return {
        id: 'w1',
        shape: 'walker',
        min: { x: x - half, y: 0, z: z - half },
        max: { x: x + half, y: height, z: z + half },
      };
    };
    const wall: Obstacle = {
      id: 'wall',
      shape: 'wall',
      min: { x: x - 0.8, y: 0, z: z + 0.27 },
      max: { x: x + 0.8, y: 1.2, z: z + 0.345 },
    };

    hub.play(false);
    hub.block([sized(1.75), wall], false);
    hub.block([sized(1.85), wall], false);
    assert.deepEqual(hub.obstacles(), [sized(1.85), wall], 'room to grow');
    assert.equal(hub.walkers()[0].height, 1.85);

    hub.block([sized(2), wall], false);
    assert.deepEqual(
      hub.obstacles(),
      [sized(1.85), wall],
      'no room for 2 m beside the wall'
    );
    assert.equal(hub.walkers()[0].height, 1.85);

    hub.play(true);
    run(4, () => {
      return false;
    });

    const at = where(hub, 'w1');

    assert.ok(Math.hypot(at.x - x, at.z - z) > 1, 'it has walked away');
    hub.block([sized(2), wall], false);
    assert.deepEqual(
      hub.obstacles(),
      [sized(2), wall],
      'away from the wall it grows, still put where it was'
    );
    assert.deepEqual(where(hub, 'w1'), at, 'growing moves it nowhere');
  });

  test('a walker walled in says so once, and walks again once it is let out', () => {
    const { hub, log, run } = build([{ hex: a, arm: 'arm-a' }], []);
    const { x, z } = centre(neighbour(a, 3));
    const wall = (
      id: string,
      dx: number,
      dz: number,
      along: 'x' | 'z'
    ): Obstacle => {
      const long = along === 'x' ? 0.8 : 0.075;
      const wide = along === 'x' ? 0.075 : 0.8;

      return {
        id,
        shape: 'wall',
        min: { x: x + dx - long, y: 0, z: z + dz - wide },
        max: { x: x + dx + long, y: 1.2, z: z + dz + wide },
      };
    };
    const walls = [
      wall('north', 0, -0.7, 'x'),
      wall('south', 0, 0.7, 'x'),
      wall('west', -0.7, 0, 'z'),
      wall('east', 0.7, 0, 'z'),
    ];
    const walker = person('w1', { x, z });

    hub.block([walker, ...walls], false);
    run(10, () => {
      return false;
    });
    assert.equal(hub.walkers()[0].state, 'walled');
    assert.deepEqual(
      log().filter((line) => {
        return line.includes('walled');
      }),
      ['null: walled w1'],
      'the floor says so once'
    );

    hub.block([walker], false);
    run(5, () => {
      return hub.walkers()[0].state === 'walking';
    });
    assert.equal(hub.walkers()[0].state, 'walking', 'let out, it walks');
  });

  test("each tick keeps what walking took for the readout: every walker's step and the ways it searched for, and nothing while paused", () => {
    const built = build([{ hex: a, arm: 'arm-a' }], []);
    const { hub, run } = built;
    const stepped = () => {
      return hub.stepped().walkers.get('w1');
    };
    let searches = 0;

    hub.block([person('w1', centre(neighbour(a, 3)))], false);
    run(2, () => {
      searches += stepped()?.searches ?? 0;

      return false;
    });
    searches += stepped()?.searches ?? 0;

    assert.ok(searches > 0, 'it searched for a way');
    assert.equal(
      searches,
      hub.walkers()[0].searches,
      'each search is counted on the tick it was made'
    );
    assert.ok(
      hub.stepped().took >= (stepped()?.took ?? Infinity),
      'all of walking took at least as long as one walker'
    );

    hub.play(false);
    still(built);
    assert.equal(hub.stepped().walkers.size, 0, 'paused, no walker steps');
    assert.equal(hub.stepped().took, 0);
  });
});
