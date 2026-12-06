import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

// Controller
import { local } from 'arm/controller/local';

// Grid
import { centre, type Hex, neighbour } from 'arm/grid/hex';

// Grid
import { alongBelt, onBelt, onLine } from 'arm/grid/layout';

// Partials
import { type Cell, create, type Line } from './hub';
import { rules } from './structure';

/** A hub over `cells` and `lines`, with an in-process controller for each arm, and a way to run it all. */
const build = (cells: Cell[], lines: Line[]) => {
  const wires = new Map<string, ReturnType<typeof local>>();
  const hub = create({
    cells,
    lines,
    connect: (arm) => {
      const wire = local(arm);

      wires.set(arm, wire);

      return wire;
    },
    feed: (arm, boxes) => {
      return wires.get(arm)?.feed(boxes);
    },
  });
  const frame = 1 / 60;

  cells.forEach(({ hex }) => {
    return hub.load(hex);
  });

  const run = (seconds: number, until: () => boolean) => {
    for (let at = 0; at < seconds && !until(); at += frame) {
      wires.forEach((wire) => {
        return wire.tick(frame);
      });
      hub.tick(frame);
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
          ? `${arm}: ${[event.text, event.detail].filter(Boolean).join(' ')}`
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
    run(60, () => {
      lines.push(...log());

      return lines.some((line) => {
        return line.includes('down own pallet');
      });
    });

    assert.ok(
      lines.some((line) => {
        return line.startsWith('arm-a: new pallet');
      }),
      lines.join('\n')
    );
    assert.ok(
      lines.some((line) => {
        return line === 'arm-a: set c1 down own pallet';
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
        return line.includes('down own pallet');
      });
    });

    assert.ok(
      lines.some((line) => {
        return line.startsWith('arm-b: new pallet');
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

    // Across the arm's swing from its pallet to the belt, beside its stand: over no pallet, so unseen from above.
    hub.block(
      [
        {
          id: 'wall',
          min: { x: at.x - 1, y: 0, z: at.z + 0.6 },
          max: { x: at.x + 1, y: 2, z: at.z + 0.7 },
        },
      ],
      false
    );
    hub.load(a);
    hub.place(one(b, a));
    run(40, () => {
      lines.push(...log());

      return lines.some((line) => {
        return line.includes('no path');
      });
    });

    assert.ok(
      lines.some((line) => {
        return line.startsWith('arm-a: wall in the way');
      }),
      lines.join('\n')
    );
    assert.ok(
      lines.some((line) => {
        return line.includes('no path for c1');
      }),
      lines.join('\n')
    );
  });

  test('an obstacle put through an arm sets its alarm off, red, till it is moved clear', () => {
    const a = { q: 0, r: 0 };
    const b = neighbour(a, 0);
    const { hub, run } = build(
      [
        { hex: a, arm: 'arm-a' },
        { hex: b, arm: 'arm-b' },
      ],
      [{ id: 'line', cells: [a, b] }]
    );
    const at = centre(a);
    const events = () => {
      return hub
        .drain()
        .filter(({ arm }) => {
          return arm === 'arm-a';
        })
        .map(({ event }) => {
          return event;
        });
    };

    // The arm settles at rest, its pad about a metre out along z.
    run(5, () => {
      return false;
    });
    events();

    // A partition across the forearm.
    hub.block(
      [
        {
          id: 'wall',
          min: { x: at.x - 1, y: 0, z: at.z + 0.75 },
          max: { x: at.x + 1, y: 2, z: at.z + 0.85 },
        },
      ],
      true
    );
    // The station's word reaches the hub on the next tick.
    run(0.1, () => {
      return false;
    });

    const struck = events();

    assert.ok(
      struck.some((event) => {
        return event.type === 'struck' && event.obstacles.join() === 'wall';
      }),
      JSON.stringify(struck)
    );
    assert.ok(
      struck.some((event) => {
        return event.type === 'alarm';
      })
    );

    run(1, () => {
      return false;
    });
    assert.equal(hub.running.get('line'), false, 'the floor stands still');

    hub.block([], true);
    run(0.1, () => {
      return false;
    });

    const clear = events();

    assert.ok(
      clear.some((event) => {
        return event.type === 'struck' && event.obstacles.length === 0;
      })
    );
    assert.ok(
      clear.some((event) => {
        return event.type === 'calm';
      })
    );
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
    const pillar = {
      id: 'pillar',
      min: { x: ahead.x - 0.1, y: 0, z: ahead.z - 0.1 },
      max: { x: ahead.x + 0.1, y: 2, z: ahead.z + 0.1 },
    };

    hub.block([pillar], true);

    const notes = hub.drain().filter(({ arm, event }) => {
      return arm === 'hub' && event.type === 'note';
    });

    assert.ok(
      notes.some(({ event }) => {
        return event.type === 'note' && event.text === 'line line stopped';
      }),
      'the log says the line stopped'
    );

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
        return line.includes('down own pallet');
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
        return line === 'arm-c: set c1 down own pallet';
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

    hub.configure('arm-a', { targets: 2, period: 1 });
    hub.place({
      id: 'p1',
      at: { parent: a, slot: 3 },
      to: c,
      queue: queue('a', 4),
      cases: stack('a', 4),
    });
    hub.place({
      id: 'p2',
      at: { parent: b, slot: 3 },
      to: c,
      queue: queue('b', 4),
      cases: stack('b', 4),
    });
    hub.place({
      id: 'p4',
      at: { parent: a, slot: 4 },
      to: c,
      queue: queue('d', 2),
      cases: stack('d', 2),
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
    hub.place({ ...one(b, a), id: 'p2', at: { parent: b, slot: 3 } });

    assert.deepEqual(
      hub.board.targets().map(({ id }) => {
        return id;
      }),
      ['p1']
    );
    assert.ok(
      hub.drain().some(({ event }) => {
        return event.type === 'note' && event.text === 'no room for p2';
      })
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
    });
    hub.place({
      id: 'p2',
      at: { parent: b, slot: 3 },
      to: c,
      queue: ['d3', 'd2', 'd1', 'd0'],
      cases: cases.map((one) => {
        return { ...one, id: one.id.replace('c', 'd') };
      }),
    });
    run(300, () => {
      lines.push(...log());

      return (
        lines.filter((line) => {
          return line.includes('down own pallet');
        }).length === 8
      );
    });

    const by = (arm: string) => {
      return lines.filter((line) => {
        return line.startsWith(`${arm}: set `) && line.includes('own pallet');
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
          min: { x: at.x + 1, y: 0, z: at.z - 0.2 },
          max: { x: at.x + 1.4, y: 0.6, z: at.z + 0.2 },
        },
      ],
      true
    );

    assert.deepEqual(told, ['arm-near']);
    hub.close();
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
    const crate = (x: number, z: number) => {
      return {
        id: 'crate',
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
    hub.close();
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
        return each.includes('down own pallet');
      });
    });
    assert.ok(
      lines.some((each) => {
        return each.includes('down own pallet');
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
          return each.startsWith('arm-b: c1 arrived');
        })
      );
    });

    assert.ok(!running(hub, 'arm-a'), lines.join('\n'));
    assert.ok(
      lines.some((each) => {
        return each.startsWith('arm-b: c1 arrived');
      }),
      lines.join('\n')
    );
    assert.ok(
      !lines.some((each) => {
        return each.startsWith('arm-a: p2 ');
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

    const { stations } = hub.layouts();

    assert.equal(hub.layouts().lines.length, 0, lines.join('\n'));
    assert.ok(
      lines.some((each) => {
        return each.startsWith('arm-b: c1 arrived');
      }),
      lines.join('\n')
    );
    assert.equal(claimed(hub, 'p2'), null);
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
        return each.startsWith('arm-b: c1 arrived');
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
        return each.includes('no belt to');
      }),
      lines.join('\n')
    );
  });

  test('a station taken off takes its own pallets with it, and one it shares with a neighbour stays', () => {
    const { hub, run } = build(cells, []);

    hub.place({
      ...one(a, a),
      id: 'shared',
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
      ['shared']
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
        return each === 'arm-a: set c2 down on the belt';
      }),
      lines.join('\n')
    );
  });
});
