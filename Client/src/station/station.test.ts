import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

// Controller
import { local } from 'arm/controller/local';

// Grid
import { neighbour, type Side, SIDES } from 'arm/grid/hex';
import {
  layout,
  line,
  onBelt,
  own,
  PALLET,
  slot,
  stretch,
} from 'arm/grid/layout';

// Hub
import type { Board, Target } from 'arm/hub/board';

// Model
import { REST } from 'arm/model/kinematics';

// Partials
import { create } from './station';

// Physics
import * as physics from 'arm/physics';
import { TICK } from 'arm/physics/constants';

// Policy
import type { Network } from 'arm/policy';

// Protocol
import type {
  Box,
  Link,
  Obstacle,
  Placement,
  Plan,
  Point,
  Report,
  Solids,
} from 'arm/protocol';

// Spec
import { DECK, MANUAL } from './constants';
import type { Case } from './spec';

await physics.load();

/** A neat stack, relative to a pallet's centre: `layers` deep, four cases a layer. */
const stacked = (layers: number): Case[] => {
  const size: [number, number, number] = [0.5, 0.3, 0.4];
  const cases: Case[] = [];

  for (let layer = 0; layer < layers; layer++) {
    [-1, 1].forEach((sx) => {
      return [-1, 1].forEach((sz) => {
        return cases.push({
          id: `${layer}${sx > 0 ? 'r' : 'l'}${sz > 0 ? 'f' : 'b'}`,
          mass: 5,
          size,
          at: { x: sx * 0.28, y: 0.144 + 0.15 + layer * 0.3, z: sz * 0.23 },
          yaw: 0,
        });
      });
    });
  }

  return cases;
};

const HEX = { q: 0, r: 0 };

/** A board with one pallet on this arm's slot 3, bound for the cell out through side 0, or with `given`. */
const board = (queue: string[], given?: Target) => {
  const target: Target = given ?? {
    id: 'p1',
    at: { parent: HEX, slot: 3 },
    to: { q: 1, r: 0 },
    queue,
    cases: stacked(2),
    count: 2,
    version: 0,
    claimed: null,
    leaving: false,
  };
  const made: Board = {
    targets: () => {
      return [target];
    },
    claim: (id, arm) => {
      if (id !== target.id || target.claimed) {
        return null;
      }
      target.claimed = arm;

      return target;
    },
    release: (_, cases, left) => {
      target.claimed = null;
      target.cases = cases;
      target.queue = left;
    },
  };

  return { target, board: made };
};

/** The obstacles each station has been told of, which `round` tells its arm's world of too. */
const standing = new WeakMap<ReturnType<typeof create>, Obstacle[]>();

/** Tells the station of `obstacles` as the hub would, and its arm's world with them at the next `round`; `moved` when the operator moved one. */
const obstruct = (
  station: ReturnType<typeof create>,
  obstacles: Obstacle[],
  moved: boolean
) => {
  standing.set(station, obstacles);
  station.obstacles(obstacles, moved);
};

/** Tells the station what the hub would of what stands round its arm: its obstacles, the board's pallet on slot 3, the buffer and the pallets it sets out, each from the floor to its deck, and `belts`. */
const round = (station: ReturnType<typeof create>, belts: Box[] = []) => {
  const { layout: laid, outbound } = station.picture();

  station.solids({
    obstacles: standing.get(station) ?? [],
    pallets: [slot(3), ...(laid.buffer ? [laid.buffer] : []), ...outbound].map(
      ([x, , z], index) => {
        return {
          id: `pallet-${index}`,
          min: { x: x - PALLET.size[0] / 2, y: 0, z: z - PALLET.size[2] / 2 },
          max: {
            x: x + PALLET.size[0] / 2,
            y: DECK,
            z: z + PALLET.size[2] / 2,
          },
        };
      }
    ),
    belts,
  });
};

/**
 * Runs the arm and the station together until the pallet has been picked up
 * and put back and its last case has had time to cross, or `seconds` pass.
 */
const run = (
  station: ReturnType<typeof create>,
  made: Board,
  target: Target,
  seconds = 90
) => {
  const events: ReturnType<typeof station.drain> = [];
  const steps = 8;
  const frame = steps * TICK;
  let claimed = false;
  let linger = 6;

  for (let at = 0; at < seconds && linger > 0; at += frame) {
    claimed ||= target.claimed !== null;
    linger -= claimed && target.claimed === null ? frame : 0;
    round(station);
    station.step(steps);
    station.tick(frame, made, []);

    const moved = station.moved();

    station.land(moved);
    station.rest(moved);
    events.push(...station.drain());
  }

  return events;
};

/** A station on a fresh arm, or on one `prime` has already worked, as an arm that outlived the last hub; `wrap` stands between the station and its arm. */
const setup = (
  queue: string[],
  prime: (wire: ReturnType<typeof local>) => void = () => {},
  wrap: (wire: ReturnType<typeof local>) => Link = (wire) => {
    return wire;
  },
  network: Network | null = null
) => {
  const wire = local({ arm: 'arm-a', network });

  prime(wire);

  const station = create({
    id: 'arm-a',
    hex: HEX,
    layout: layout({
      belts: [
        stretch(line('a>b', [HEX, neighbour(HEX, 0)]), HEX, {
          end: false,
          downstream: [neighbour(HEX, 0)],
        }),
      ],
    }),
    link: wrap(wire),
    policy: network && 'test',
  });
  const { board: made, target } = board(queue);

  station.load([]);

  return { wire, station, board: made, target };
};

/** A station at the end of a line, with `shared` sides it can't set a pallet on, and a case at its pick zone. */
const ending = (shared: Side[]) => {
  const wire = local({ arm: 'arm-c' });
  const belt = stretch(line('b>c', [neighbour(HEX, 3), HEX]), HEX, {
    end: true,
    downstream: [],
  });
  const station = create({
    id: 'arm-c',
    hex: HEX,
    layout: layout({ belts: [belt], shared }),
    link: wire,
  });
  const own = stacked(1)[0];
  const rider = {
    id: own.id,
    own,
    belt: belt.id,
    distance: 0,
    lateral: 0,
    yaw: 0,
    to: HEX,
  };

  station.load([]);

  return { station, rider, belt };
};

/** Each note as one line: its key, then the ids it names. */
const texts = (events: ReturnType<ReturnType<typeof create>['drain']>) => {
  return events
    .filter((event) => {
      return event.type === 'note';
    })
    .map(({ key, values }) => {
      return [key, values?.case, values?.pallet, ...(values?.obstacles ?? [])]
        .filter(Boolean)
        .join(' ');
    });
};

describe('a station', () => {
  test('works a pallet on its slot, sends its queue out, and stops working it, keeping its pile', () => {
    const { station, board: made, target } = setup(['1rf', '1lf']);
    const events = run(station, made, target);
    const notes = texts(events);

    assert.ok(
      notes.some((text) => {
        return text.startsWith('claimed p1');
      }),
      notes.join('\n')
    );
    assert.ok(
      notes.some((text) => {
        return text.startsWith('set_down_belt 1rf');
      }),
      notes.join('\n')
    );
    assert.ok(
      notes.some((text) => {
        return text.startsWith('released p1');
      }),
      notes.join('\n')
    );
    assert.equal(
      events.filter((event) => {
        return event.type === 'placed';
      }).length,
      2
    );
    assert.equal(target.cases.length, 6);
    assert.deepEqual(
      Object.keys(station.snapshot().cases).sort(),
      target.cases
        .map(({ id }) => {
          return id;
        })
        .sort()
    );
  });

  test('numbers its plans after those an earlier hub sent the arm', () => {
    const {
      station,
      board: made,
      target,
    } = setup(['1rf'], (wire) => {
      wire.send({
        type: 'load',
        arm: 'arm-a',
        plan: {
          arm: 'arm-a',
          revision: 6,
          holding: null,
          known: [],
          instructions: [],
        },
      });
      wire.tick(1 / TICK);
    });
    const events = run(station, made, target);
    const notes = texts(events);

    assert.ok(
      !notes.some((text) => {
        return text.startsWith('rejected');
      }),
      notes.join('\n')
    );
    assert.ok(
      notes.some((text) => {
        return text.startsWith('released p1');
      }),
      notes.join('\n')
    );
  });

  test('moves what is on top of a buried case to the buffer first', () => {
    const { station, board: made, target } = setup(['0rf']);
    const events = run(station, made, target);
    const notes = texts(events);

    assert.ok(
      notes.some((text) => {
        return text.startsWith('set_down_buffer 1rf');
      }),
      notes.join('\n')
    );
    assert.ok(
      target.cases.every(({ id }) => {
        return id !== '0rf';
      })
    );
    assert.ok(
      target.cases.every(({ id }) => {
        return id !== '1rf';
      }),
      'the case on the buffer stays with the arm'
    );
    assert.ok(station.snapshot().cases['1rf']);
  });

  test("works a buried case's plan out over several ticks, standing still meanwhile (D177)", () => {
    const { station, board: made } = setup(['0rf']);
    const steps = 8;
    // The pad at each tick while the case is queued and the arm has no job yet: its plan being worked out.
    const planning: Point[] = [];

    for (let tick = 0; tick < 200 && !station.picture().job; tick += 1) {
      round(station);
      station.step(steps);
      station.tick(steps * TICK, made, []);
      station.drain();

      const { queue, job, telemetry } = station.picture();

      if (queue.length && !job && telemetry) {
        planning.push(telemetry.pad.at);
      }
    }

    assert.ok(station.picture().job, 'the plan came');
    assert.ok(planning.length > 5, `${planning.length} ticks`);
    assert.ok(
      planning.every(({ x, y, z }) => {
        const [first] = planning;

        return Math.hypot(x - first.x, y - first.y, z - first.z) < 0.001;
      })
    );
  });

  test('follows a plan that changes while it works', () => {
    const { station, board: made, target } = setup(['1rf', '1lf', '1rb']);

    const first = run(station, made, target, 5);

    target.queue = ['1lb'];
    target.version += 1;

    const sent = [...first, ...run(station, made, target)]
      .filter((event) => {
        return event.type === 'placed';
      })
      .map((event) => {
        return event.rider.id;
      });

    // The case under way, off the new plan, goes back where it was; only the new plan is followed (D130).
    assert.deepEqual(sent, ['1lb']);
    assert.ok(
      target.cases.some(({ id }) => {
        return id === '1rf';
      })
    );
  });

  test('carries on with the move under way when a case is asked for mid-job', () => {
    const { station, wire, board: made, target } = setup(['0rf']);
    const events: ReturnType<typeof station.drain> = [];
    const sent: string[] = [];
    const send = wire.send;
    let under: string | undefined;

    wire.send = (command) => {
      sent.push(command.type);

      return send(command);
    };

    for (let at = 0; at < 30 && !under; at += 0.25) {
      events.push(...run(station, made, target, 0.25));
      under = events.findLast((event) => {
        return event.type === 'cell';
      })?.holding?.id;
    }

    assert.ok(under && under !== '0rf', `holding ${under}`);

    const before = sent.length;

    target.queue = ['0rf', '1lf'];
    target.version += 1;
    events.push(...run(station, made, target));

    const lines = texts(events);

    assert.ok(!sent.slice(before).includes('hold'), sent.join(', '));

    assert.ok(
      lines.some((line) => {
        return line.startsWith(`set_down_buffer ${under}`);
      }),
      lines.join('\n')
    );
    assert.ok(
      !lines.some((line) => {
        return line.startsWith(`returned ${under}`);
      }),
      lines.join('\n')
    );
    assert.deepEqual(
      events
        .filter((event) => {
          return event.type === 'placed';
        })
        .map((event) => {
          return event.rider.id;
        }),
      ['0rf', '1lf']
    );
  });

  test('leaves a case it has no way to, and sends the next', () => {
    const { station, board: made, target } = setup(['1rf', '1lb']);
    const [x, , z] = slot(3);
    const beam = {
      id: 'beam',
      min: { x: x + 0.03, y: 0.764, z: z + 0.03 },
      max: { x: x + 0.53, y: 0.914, z: z + 0.43 },
    };

    obstruct(station, [{ ...beam, shape: 'block' }], false);

    const events = run(station, made, target);

    assert.ok(
      events.some((event) => {
        return (
          event.type === 'refuse' &&
          event.target === '1rf' &&
          event.across.includes('beam')
        );
      }),
      texts(events).join('\n')
    );
    assert.deepEqual(
      events
        .filter((event) => {
          return event.type === 'placed';
        })
        .map((event) => {
          return event.rider.id;
        }),
      ['1lb']
    );
  });

  test('leaves a pallet alone when it has no belt toward its cell', () => {
    const { station, board: made, target } = setup(['1rf']);

    target.to = { q: -1, r: 0 };

    const events = run(station, made, target, 3);

    assert.equal(target.claimed, null);
    assert.ok(
      events.some((event) => {
        return event.type === 'note' && event.key === 'unrouted';
      })
    );
  });

  test('at the end of a line, takes a case where it rode, across the belt too (D178)', () => {
    const { station, rider, belt } = ending([]);

    assert.ok(station.receive({ ...rider, lateral: 0.05 }));

    const taken = station.snapshot().cases[rider.id];
    const rode = onBelt(belt, belt.pick, 0.05);

    assert.ok(taken, 'the arm took the case');
    assert.ok(
      Math.hypot(taken.at.x - rode.x, taken.at.z - rode.z) < 1e-9,
      `taken at ${JSON.stringify(taken.at)}, rode at ${JSON.stringify(rode)}`
    );
  });

  test('at the end of a line, has no buffer and sets a pallet of its own on a free slot for what arrives', () => {
    const { station, rider } = ending([]);

    assert.equal(station.layout.buffer, null);
    assert.ok(station.receive(rider));

    const events = station.drain();

    assert.ok(
      events.some((event) => {
        return event.type === 'pallet';
      })
    );
    assert.equal(station.layout.pallets.length, 1);
  });

  test('at the end of a line, stops with the alarm on when no slot is left for a pallet', () => {
    const { station, rider } = ending([0, 1, 2, 3, 4, 5]);

    assert.equal(station.receive(rider), false);

    const events = station.drain();

    assert.ok(
      events.some((event) => {
        return event.type === 'alarm';
      })
    );
    assert.ok(texts(events).includes('full'));
    assert.equal(station.ready(rider.belt), false);
  });

  test('at the end of a line, waits with no alarm while a walker stands on every free slot, and sets its pallet out once one clears (D243)', () => {
    const { station, rider } = ending([]);
    const free = SIDES.filter((side) => {
      return own(station.layout, side);
    });

    station.walkers(
      free.map((side, index) => {
        const [x, , z] = slot(side);

        return {
          id: `w${index}`,
          at: { x, z },
          height: 1.75,
          velocity: { x: 0, z: 0 },
        };
      })
    );

    assert.equal(station.receive(rider), false);

    const waited = station.drain();

    assert.ok(
      !waited.some((event) => {
        return event.type === 'alarm';
      }),
      'no alarm'
    );
    assert.ok(
      texts(waited).some((text) => {
        return text.startsWith('walker');
      }),
      'the log names the walkers'
    );
    assert.equal(station.ready(rider.belt), false);

    station.walkers([]);
    station.tick(0.1);

    assert.ok(station.receive(rider));
    assert.ok(
      station.drain().some((event) => {
        return event.type === 'pallet';
      })
    );
  });

  test('at the end of a line, stops with its alarm on while an obstacle stands on every free slot, and goes on once one moves off (D243)', () => {
    const { station, rider } = ending([]);
    const free = SIDES.filter((side) => {
      return own(station.layout, side);
    });
    const blocks = free.map((side) => {
      const [x, , z] = slot(side);

      return {
        id: `block-${side}`,
        shape: 'block' as const,
        min: { x: x - 0.2, y: 0, z: z - 0.2 },
        max: { x: x + 0.2, y: 0.6, z: z + 0.2 },
      };
    });

    obstruct(station, blocks, true);

    assert.equal(station.receive(rider), false);

    const stopped = station.drain();

    assert.ok(
      stopped.some((event) => {
        return event.type === 'alarm';
      })
    );
    assert.ok(
      texts(stopped).includes(
        [
          'slot_blocked',
          ...blocks.map(({ id }) => {
            return id;
          }),
        ].join(' ')
      ),
      texts(stopped).join('\n')
    );

    obstruct(station, blocks.slice(1), true);
    station.tick(0.1);

    assert.ok(
      station.drain().some((event) => {
        return event.type === 'calm';
      }),
      'the alarm goes off'
    );
    assert.ok(station.receive(rider));
    assert.equal(station.layout.pallets[0].side, free[0]);
  });
});

describe('perception', () => {
  test('takes where a case comes to rest into its record, so building its world again leaves it there (D178)', () => {
    const { station, board: made, target } = setup([]);
    const top = target.cases.find(({ id }) => {
      return id === '1rf';
    })!;
    const stood = top.at.y;
    const steps = 8;
    const frame = steps * TICK;
    const play = (seconds: number) => {
      const said: string[] = [];

      for (let at = 0; at < seconds; at += frame) {
        round(station);
        station.step(steps);
        station.tick(frame, made, []);

        const moved = station.moved();

        station.land(moved);
        station.rest(moved);
        said.push(
          ...moved.map(({ id }) => {
            return id;
          })
        );
      }

      return said;
    };

    // 3 cm above the pile, so it drops onto it in the arm's world.
    top.at = { ...top.at, y: stood + 0.03 };
    play(2);

    const own = station.snapshot().cases['1rf'];

    assert.ok(own, 'the station never took the pallet');
    assert.ok(
      Math.abs(own.at.y - stood) < 0.005,
      `recorded at ${own.at.y}, resting on the pile at ${stood}`
    );

    // An obstacle far off only builds the arm's world again.
    obstruct(
      station,
      [
        {
          id: 'far',
          shape: 'block',
          min: { x: 10, y: 0, z: 10 },
          max: { x: 10.5, y: 0.5, z: 10.5 },
        },
      ],
      false
    );

    const after = play(1);

    assert.deepEqual(after, [], `moved after the rebuild: ${after.join(', ')}`);
  });

  test('carries on after its sensors find an obstacle its plan already clears', () => {
    const { station, board: made, target } = setup([]);
    const [x, , z] = slot(3);
    // Beside the pallet, near enough for the sensors on the way down, but clear of every path.
    const pillar = {
      id: 'pillar',
      min: { x: x - 1, y: 0, z: z - 0.1 },
      max: { x: x - 0.8, y: 1.6, z: z + 0.1 },
    };

    obstruct(station, [{ ...pillar, shape: 'post' }], false);
    target.queue = target.cases
      .map(({ id }) => {
        return id;
      })
      .reverse();

    const events = run(station, made, target, 300);

    assert.ok(
      events.some((event) => {
        return texts([event]).includes('held pillar');
      }),
      'the sensors find the pillar'
    );
    assert.deepEqual(
      target.queue,
      [],
      'every case goes, none left on the pallet'
    );
  });
  test('holds and plans again when an obstacle is put across its way, and leaves the case when there is no way', () => {
    const { wire, station, board: made, target } = setup(['1rf']);
    const [x, , z] = slot(3);
    const sent: string[] = [];
    const send = wire.send;

    wire.send = (command) => {
      sent.push(command.type);

      return send(command);
    };

    const events = run(station, made, target, 0.5);

    assert.ok(sent.includes('load'), sent.join(', '));

    const across = {
      id: 'across',
      min: { x: x + 0.03, y: 1.044, z: z + 0.03 },
      max: { x: x + 0.53, y: 1.194, z: z + 0.43 },
    };
    const before = sent.length;

    obstruct(station, [{ ...across, shape: 'block' }], true);
    events.push(...run(station, made, target, 5));

    assert.ok(sent.slice(before).includes('hold'), sent.join(', '));
    assert.ok(
      events.some((event) => {
        return (
          event.type === 'refuse' &&
          event.target === '1rf' &&
          event.across.includes('across')
        );
      }),
      texts(events).join('\n')
    );
    assert.ok(
      !events.some((event) => {
        return event.type === 'placed';
      })
    );
  });

  test('carries on as planned when an obstacle is moved somewhere clear of its way', () => {
    const { wire, station, board: made, target } = setup(['1rf']);
    const sent: string[] = [];
    const send = wire.send;

    wire.send = (command) => {
      sent.push(command.type);

      return send(command);
    };

    const events = run(station, made, target, 0.5);

    assert.ok(sent.includes('load'), sent.join(', '));

    const far = {
      id: 'far',
      min: { x: 2.9, y: 0, z: 2.9 },
      max: { x: 3, y: 1, z: 3 },
    };
    const before = sent.length;

    obstruct(station, [{ ...far, shape: 'block' }], true);
    events.push(...run(station, made, target));

    assert.deepEqual(
      sent.slice(before).filter((type) => {
        return type === 'hold';
      }),
      []
    );
    assert.deepEqual(
      events
        .filter((event) => {
          return event.type === 'placed';
        })
        .map((event) => {
          return event.rider.id;
        }),
      ['1rf']
    );
  });

  test('takes back a pallet it just put back, for a case clicked after, without waiting out its period', () => {
    const { station, board: made, target } = setup(['1rf']);

    run(station, made, target);
    assert.equal(
      target.claimed,
      null,
      'the first case went and the pallet is back'
    );

    target.queue = ['1lf'];
    target.version += 1;

    const events = run(station, made, target, 30);

    assert.ok(
      events.some((event) => {
        return texts([event]).includes('picked 1lf');
      }),
      'the second case is picked well inside the 60 seconds'
    );
  });
});

/** Runs the arm and the station for `seconds` with `belt` in its world too, as the hub has it, and what the station said meanwhile. */
const settle = (
  station: ReturnType<typeof create>,
  made: Board,
  seconds: number,
  belt?: Box
) => {
  const events: ReturnType<typeof station.drain> = [];
  const steps = 8;
  const frame = steps * TICK;

  for (let at = 0; at < seconds; at += frame) {
    round(station, belt ? [belt] : []);
    station.step(steps);
    station.tick(frame, made, []);

    const moved = station.moved();

    station.land(moved);
    station.rest(moved);
    events.push(...station.drain());
  }

  return events;
};

/** A station whose arm's reports can be added to, as the controller would send them, and every plan it sends. */
const watched = (queue: string[]) => {
  let report: Parameters<Link['listen']>[0] = () => {};
  const loads: Plan[] = [];
  const made = setup(queue, undefined, (wire) => {
    return {
      ...wire,
      listen: (handler) => {
        report = handler;

        return wire.listen(handler);
      },
      send: (command) => {
        if (command.type === 'load') {
          loads.push(command.plan);
        }

        return wire.send(command);
      },
    };
  });

  return {
    ...made,
    report: (one: Report) => {
      return report(one);
    },
    loads,
  };
};

/** The P0's warning as the page reads it, in order: `answer` with the key of the note after it, `answered`, `alarm` and `calm` (D176). */
const answers = (events: ReturnType<ReturnType<typeof create>['drain']>) => {
  return events.flatMap((event, index) => {
    const next = events[index + 1];

    if (event.type === 'answer') {
      return [`answer ${next?.type === 'note' ? next.key : ''}`];
    }

    return ['answered', 'alarm', 'calm'].includes(event.type)
      ? [event.type]
      : [];
  });
};

/** Each move's own top speed in `plan`, in order. */
const speeds = (plan: Plan) => {
  return plan.instructions.flatMap((step) => {
    return step.do === 'move' ? [step.speed] : [];
  });
};

/** Stands between a station and its arm and, once told, reports a case where a knock left it, level on whatever is at `at` in the arm's frame, as the arm's world would. */
const knocking = () => {
  let knocked: Placement | null = null;

  return {
    wrap: (wire: ReturnType<typeof local>): Link => {
      return {
        ...wire,
        moved: () => {
          const moved = wire.moved();
          const one = knocked;

          knocked = null;

          return one
            ? [
                ...moved.filter(({ id }) => {
                  return id !== one.id;
                }),
                one,
              ]
            : moved;
        },
      };
    },
    /** Run the station a moment first: its world reports a case as it builds it. */
    knock: ({ id, size }: Case, at: Point) => {
      knocked = {
        id,
        size,
        at: { ...at, y: at.y + size[1] / 2 },
        quaternion: { x: 0, y: 0, z: 0, w: 1 },
      };
    },
  };
};

/** The case on top of the pile on slot 3. */
const top = (target: ReturnType<typeof setup>['target']) => {
  return target.cases.find(({ id }) => {
    return id === '1rf';
  })!;
};

describe('loose cases (D178)', () => {
  test('takes a case knocked off its pallet in its own cell to its buffer', () => {
    const { station, board: made, target } = setup([]);
    const knocked = top(target);
    const [x, , z] = slot(3);

    // On the floor beside its pallet before the station takes the pile, so its arm's world has it there, since a world leaves a case it holds where its physics has it (D184). A pile's cases stand where they do on their pallet.
    knocked.at = { x: -1.31 - x, y: knocked.size[1] / 2, z: 0.1 - z };

    const events = settle(station, made, 40);
    const notes = texts(events);
    const own = station.snapshot().cases['1rf'];
    const [bx, , bz] = station.picture().layout.buffer!;
    const cell = events.findLast((event) => {
      return event.type === 'cell';
    });

    assert.ok(
      events.some((event) => {
        return event.type === 'loose' && event.target === '1rf';
      }),
      'the hub was never told the case is off its pallet'
    );
    assert.ok(notes.includes('set_down_buffer 1rf'), notes.join('\n'));
    assert.ok(
      Math.hypot(own.at.x - bx, own.at.z - bz) < 0.6,
      `on the buffer: ${JSON.stringify(own.at)}`
    );
    assert.ok(
      cell?.type === 'cell' && cell.aside.includes('1rf'),
      "not on the buffer's queue"
    );
  });

  test('lets a case knocked onto a belt ride it, bound where its pallet sends cases', () => {
    const hit = knocking();
    const { station, board: made, target } = setup([], undefined, hit.wrap);
    const belt = station.picture().layout.belts[0];
    const middle = onBelt(belt, 0);

    settle(station, made, 0.2);
    hit.knock(top(target), { ...onBelt(belt, 1), y: belt.height });

    const events = settle(station, made, 3, {
      id: belt.id,
      min: { x: middle.x - 2, y: 0, z: middle.z - belt.width / 2 },
      max: { x: middle.x + 2, y: belt.height, z: middle.z + belt.width / 2 },
      yaw: -belt.heading,
    });
    const placed = events.find((event) => {
      return event.type === 'placed' && event.rider.id === '1rf';
    });

    assert.ok(placed?.type === 'placed', 'the case never rode the belt');
    assert.equal(placed.rider.belt, belt.id);
    assert.deepEqual(placed.rider.to, target.to);
    assert.ok(
      Math.abs(placed.rider.distance - 1) < 0.05,
      `${placed.rider.distance}`
    );
    assert.equal(station.snapshot().cases['1rf'], undefined);
  });

  test("hands the hub a case knocked into another cell, in the floor's frame, bound where its pallet sends cases", () => {
    const hit = knocking();
    const { station, board: made, target } = setup([], undefined, hit.wrap);

    settle(station, made, 0.2);
    hit.knock(top(target), { x: -3, y: 0, z: -1.9 });

    const events = settle(station, made, 3);
    const handed = events.find((event) => {
      return event.type === 'hand' && event.own.id === '1rf';
    });

    assert.ok(handed?.type === 'hand', 'the case was never handed on');
    assert.ok(
      Math.hypot(handed.own.at.x + 3, handed.own.at.z + 1.9) < 0.05,
      JSON.stringify(handed.own.at)
    );
    assert.deepEqual(handed.to, target.to);
    assert.equal(station.snapshot().cases['1rf'], undefined);
  });
  test('leaves a case propped on an edge where it is, and says so once', () => {
    const half = (20 * Math.PI) / 180 / 2;
    let tipped = false;
    // Its world reports it once tipped 20° onto an edge, and nothing after, as if it stayed there.
    const {
      station,
      board: made,
      target,
    } = setup([], undefined, (wire) => {
      return {
        ...wire,
        moved: () => {
          return wire.moved().flatMap((one) => {
            if (one.id !== '1rf') {
              return [one];
            }

            if (tipped) {
              return [];
            }

            tipped = true;

            return [
              {
                ...one,
                quaternion: {
                  x: Math.sin(half),
                  y: 0,
                  z: 0,
                  w: Math.cos(half),
                },
              },
            ];
          });
        },
      };
    });

    const before = settle(station, made, 0.2);

    target.queue = ['1rf'];

    const notes = texts([...before, ...settle(station, made, 20)]);

    assert.equal(
      notes.filter((text) => {
        return text === 'propped 1rf';
      }).length,
      1,
      notes.join('\n')
    );
    assert.ok(!notes.includes('picked 1rf'), notes.join('\n'));
    assert.ok(station.snapshot().cases['1rf'].propped, 'recorded level');
  });
});

/** Stands between a station and its arm, building case `id` `extra` metres taller in the arm's world than the station has it, and reporting it at the station's sizes, its underside where it is, as a case bigger than its label says. */
const taller = (id: string, extra: number) => {
  return (wire: ReturnType<typeof local>): Link => {
    return {
      ...wire,
      solids: (solids) => {
        wire.solids({
          ...solids,
          cases: solids.cases.map((one) => {
            return one.id === id
              ? { ...one, max: { ...one.max, y: one.max.y + extra } }
              : one;
          }),
        });
      },
      moved: () => {
        return wire.moved().map((one) => {
          return one.id === id
            ? {
                ...one,
                at: { ...one.at, y: one.at.y - extra / 2 },
                size: [one.size[0], one.size[1] - extra, one.size[2]],
              }
            : one;
        });
      },
    };
  };
};

describe('a move the arm cannot finish (D179)', () => {
  test('grips a case where the pad stopped on it, and lets it go where it stopped once a trial holds', () => {
    const { station, board: made } = setup(
      ['0rf'],
      undefined,
      taller('1rf', 0.015)
    );
    const notes = texts(settle(station, made, 60));

    assert.ok(notes.includes('set_down_buffer 1rf'), notes.join('\n'));
    assert.ok(notes.includes('set_down_belt 0rf'), notes.join('\n'));
    assert.ok(!notes.includes('stuck'), notes.join('\n'));
  });

  test('answers a stall it has no other answer for as a P0: plans again from where it stands, its first move slow (D176)', () => {
    const { station, board: made, report, loads } = watched(['1rf']);
    const events = settle(station, made, 0.2);

    for (
      let at = 0;
      at < 30 && !texts(events).includes('picked 1rf');
      at += 0.2
    ) {
      events.push(...settle(station, made, 0.2));
    }

    const before = loads.length;

    // As the controller says it when the joints stand still short of a move's end on the way out.
    report({
      type: 'held',
      arm: 'arm-a',
      cause: 'sensor',
      seen: ['stall'],
      holding: null,
    });
    events.push(...settle(station, made, 60));

    const notes = texts(events);
    const again = loads.slice(before)[0];

    assert.ok(!notes.includes('stuck'), notes.join('\n'));
    assert.deepEqual(answers(events), ['answer stalled', 'answered']);
    assert.deepEqual(speeds(again), [
      MANUAL,
      ...speeds(again).slice(1).fill(undefined),
    ]);
    assert.ok(notes.includes('set_down_belt 1rf'), notes.join('\n'));
  });
});

describe('a pick with no case under the pad (D176)', () => {
  test('is a P0 the arm answers by planning again, its first move slow', () => {
    let hidden = true;
    let told: Solids | null = null;
    let before = 0;
    const loads: Plan[] = [];
    const { station, board: made } = setup(['1rf'], undefined, (wire) => {
      return {
        ...wire,
        // The arm's world has no 1rf until the pad has come down where the picture has it.
        solids: (next) => {
          told = next;

          return wire.solids(
            hidden
              ? {
                  ...next,
                  cases: next.cases.filter(({ id }) => {
                    return id !== '1rf';
                  }),
                }
              : next
          );
        },
        listen: (handler) => {
          return wire.listen((report) => {
            if (
              hidden &&
              told &&
              report.type === 'held' &&
              report.seen.includes('missed')
            ) {
              hidden = false;
              before = loads.length;
              wire.solids(told);
            }

            handler(report);
          });
        },
        send: (command) => {
          if (command.type === 'load') {
            loads.push(command.plan);
          }

          return wire.send(command);
        },
      };
    });
    const events = settle(station, made, 40);
    const notes = texts(events);
    const missed = notes.indexOf('missed');

    assert.ok(!hidden, 'the pad came down on nothing');
    assert.deepEqual(answers(events), ['answer missed', 'answered']);
    assert.equal(speeds(loads[before])[0], MANUAL);
    assert.ok(
      missed >= 0 && notes.indexOf('picked 1rf') > missed,
      notes.join('\n')
    );
    assert.ok(notes.includes('set_down_belt 1rf'), notes.join('\n'));
  });
});

describe('a case moving on its own (D176)', () => {
  test('holds every plan till it rests, and is planned from where it rested', () => {
    const plans: Plan[] = [];
    let stirring = 0;
    const {
      station,
      board: made,
      target,
    } = setup([], undefined, (wire) => {
      return {
        ...wire,
        send: (command) => {
          if (command.type === 'load') {
            plans.push(command.plan);
          }

          return wire.send(command);
        },
        // As the arm's world says it of a case sliding on its pile, a couple of millimetres a step.
        moved: () => {
          const moved = wire.moved();
          const own = station.picture().cases['1lb'];

          if (stirring <= 0 || !own) {
            return moved;
          }

          stirring -= 1;

          return [
            ...moved,
            {
              id: own.id,
              size: own.size,
              at: { ...own.at, x: own.at.x + (stirring % 2) * 0.002 },
              quaternion: { x: 0, y: 0, z: 0, w: 1 },
            },
          ];
        },
      };
    });
    const picks = () => {
      return plans.filter(({ instructions }) => {
        return instructions.some((step) => {
          return step.do === 'pick';
        });
      });
    };

    settle(station, made, 0.2);
    stirring = 200;
    settle(station, made, 0.1);
    target.queue.push('1rf');
    settle(station, made, 1.9);

    assert.ok(stirring > 0, 'the case still slides');
    assert.deepEqual(picks(), [], 'no plan while the case slides');

    const notes = texts(settle(station, made, 30));

    assert.ok(picks().length, 'it plans once the case rests');
    assert.ok(notes.includes('picked 1rf'), notes.join('\n'));
  });
});

describe('a P0 (D176)', () => {
  test('with its case down, goes back to rest by a planned way, its first move slow', () => {
    const { station, board: made, report, loads } = watched(['1rf']);
    const events = settle(station, made, 0.2);

    for (
      let at = 0;
      at < 60 && !texts(events).includes('set_down_belt 1rf');
      at += 0.2
    ) {
      events.push(...settle(station, made, 0.2));
    }

    events.push(...settle(station, made, 0.3));

    const before = loads.length;

    // As the controller says it when its sensors see something on the way back.
    report({
      type: 'held',
      arm: 'arm-a',
      cause: 'sensor',
      seen: ['ghost'],
      holding: null,
    });
    events.push(...settle(station, made, 15));

    const home = loads.slice(before);
    const last = home[0]?.instructions.at(-1);

    assert.equal(home.length, 1, 'one plan, the way home');
    assert.deepEqual(answers(events), ['answer held', 'answered']);
    assert.deepEqual(speeds(home[0]), [
      MANUAL,
      ...speeds(home[0]).slice(1).fill(undefined),
    ]);
    assert.deepEqual(
      last?.do === 'move' && last.to.at,
      REST,
      'it ends at rest'
    );
  });

  test('backs off along the path it came till the planner takes its pose, then plans again, its first move slow; met on the way, it stops with the alarm on till a change lets it go on', () => {
    const { station, board: made, report, loads } = watched(['1rf']);
    const events: ReturnType<typeof station.drain> = [];
    const near = () => {
      const { telemetry } = station.picture();
      const plan = loads.at(-1);

      if (!telemetry || telemetry.revision !== plan?.revision) {
        return false;
      }

      const doing = plan.instructions[telemetry.step];
      const next = plan.instructions[telemetry.step + 1];
      const { at } = telemetry.pad;

      return (
        doing?.do === 'move' &&
        doing.ease === 'arrive' &&
        next?.do === 'pick' &&
        Math.hypot(
          at.x - doing.to.at.x,
          at.y - doing.to.at.y,
          at.z - doing.to.at.z
        ) < 0.03
      );
    };

    for (let at = 0; at < 30 && !near(); at += 0.02) {
      events.push(...settle(station, made, 0.02));
    }

    assert.ok(near(), 'the pad comes down to within 3 cm of the case');

    const pad = station.picture().telemetry!.pad.at;

    // As the controller says it when the arm touches something it shouldn't.
    report({
      type: 'held',
      arm: 'arm-a',
      cause: 'sensor',
      seen: ['contact'],
      holding: null,
    });
    events.push(...settle(station, made, 0.02));

    const back = loads.at(-1)!;

    assert.ok(
      back.instructions.every((step) => {
        return step.do === 'move' && step.speed === MANUAL;
      }),
      'the back-off retraces the path slowly'
    );
    assert.ok(
      back.instructions[0].do === 'move' &&
        back.instructions[0].to.at.y > pad.y,
      'up the way it came down'
    );

    report({
      type: 'held',
      arm: 'arm-a',
      cause: 'sensor',
      seen: ['contact'],
      holding: null,
    });
    events.push(...settle(station, made, 0.5));

    assert.ok(texts(events).includes('stuck'), texts(events).join('\n'));
    assert.deepEqual(answers(events), ['answer contact', 'alarm']);

    const before = loads.length;

    obstruct(station, [], true);
    events.push(...settle(station, made, 60));

    const notes = texts(events);
    const again = loads.slice(before).find((plan) => {
      return plan.instructions.some((step) => {
        return step.do === 'move' && step.speed === undefined;
      });
    });

    assert.deepEqual(answers(events), [
      'answer contact',
      'alarm',
      'calm',
      'answer contact',
      'answered',
    ]);
    assert.ok(again, 'it plans again');
    assert.deepEqual(speeds(again), [
      MANUAL,
      ...speeds(again).slice(1).fill(undefined),
    ]);
    assert.ok(notes.includes('picked 1rf'), notes.join('\n'));
    assert.ok(notes.includes('set_down_belt 1rf'), notes.join('\n'));
  });
});

describe('a walker in reach (D188)', () => {
  const stands = (x: number, z: number) => {
    return { id: 'w1', at: { x, z }, height: 1.75, velocity: { x: 0, z: 0 } };
  };
  const walked = (events: ReturnType<ReturnType<typeof create>['drain']>) => {
    return events.flatMap((event) => {
      return event.type === 'note' && event.key === 'walker'
        ? [`${event.values?.obstacles?.join()}${event.repeat ? ' again' : ''}`]
        : [];
    });
  };

  test('stops the arm, which waits till its sensors read clear for a second, then plans again from where it stands, its first move slow, counting nothing; the log names the walker once while it stays in reach', () => {
    const { station, board: made, loads } = watched(['1rf']);
    const events: ReturnType<typeof station.drain> = [];
    const way = stands(-0.485, -0.973);

    station.walkers([way]);

    for (let at = 0; at < 20 && !walked(events).length; at += 0.1) {
      events.push(...settle(station, made, 0.1));
    }

    assert.deepEqual(walked(events), ['w1'], 'the log names the walker');
    assert.deepEqual(answers(events).slice(-1), ['answer walker']);

    const before = loads.length;

    events.push(...settle(station, made, 3));
    assert.equal(loads.length, before, 'no plan while it stands there');

    station.walkers([stands(5, 5)]);
    events.push(...settle(station, made, 0.8));
    assert.equal(loads.length, before, 'none till a second has passed');
    events.push(...settle(station, made, 0.5));
    assert.equal(loads.length, before + 1, 'then it plans again');
    assert.equal(speeds(loads[before])[0], MANUAL, 'its first move slow');
    assert.ok(!loads[before].known.includes('w1'), 'counting nothing');

    station.walkers([way]);

    for (let at = 0; at < 10 && walked(events).length < 2; at += 0.1) {
      events.push(...settle(station, made, 0.1));
    }

    assert.deepEqual(
      walked(events),
      ['w1', 'w1 again'],
      'stopped again while in reach, its badge names the walker with no new log line'
    );

    station.walkers([]);
    events.push(...settle(station, made, 1.5));
    station.walkers([way]);

    for (let at = 0; at < 10 && walked(events).length < 3; at += 0.1) {
      events.push(...settle(station, made, 0.1));
    }

    assert.deepEqual(
      walked(events),
      ['w1', 'w1 again', 'w1'],
      'once it has left the reach, the log names it again'
    );
  });
});

test('a station saved while it works out a plan, made again with its arm on another thread, works the plan out again and finishes the pallet as the one it came from did (D190)', () => {
  const { wire, station, board: made, target } = setup(['1rf', '1lf']);
  const steps = 8;
  const frame = steps * TICK;
  const save = () => {
    return {
      station: station.save({ worlds: true }),
      arm: wire.save({ worlds: true }),
    };
  };
  let saved = save();

  for (let at = 0; at < 30 && !saved.station.planning; at += frame) {
    round(station);
    station.step(steps);
    station.tick(frame, made, []);

    const moved = station.moved();

    station.land(moved);
    station.rest(moved);
    station.drain();
    saved = save();
  }

  assert.ok(saved.station.planning, 'the station was working out a plan');

  const copy = board([], structuredClone(target));
  const again = create({
    id: 'arm-a',
    hex: HEX,
    layout: saved.station.layout,
    link: local({ arm: 'arm-a', saved: saved.arm }),
    saved: saved.station,
  });

  assert.deepEqual(again.picture(), station.picture());

  run(station, made, target);
  run(again, copy.board, copy.target);

  const ids = (cases: Case[]) => {
    return cases
      .map(({ id }) => {
        return id;
      })
      .sort();
  };

  assert.deepEqual(target.queue, []);
  assert.deepEqual(copy.target.queue, []);
  assert.deepEqual(ids(copy.target.cases), ids(target.cases));
});

test('a station made from a copy while its arm holds a case builds its worlds from its record, keeps the case in the grip, answers the takeover as a P0 and finishes the pallet as the one it came from did (D204, D207, D209)', () => {
  const { wire, station, board: made, target } = setup(['1rf', '1lf']);
  const steps = 8;
  const frame = steps * TICK;
  const copy = () => {
    return {
      station: station.save({ worlds: false }),
      arm: wire.save({ worlds: false }),
    };
  };
  let saved = copy();

  for (
    let at = 0;
    at < 30 && !(saved.arm.holding && saved.arm.said.has(saved.arm.holding));
    at += frame
  ) {
    round(station);
    station.step(steps);
    station.tick(frame, made, []);

    const moved = station.moved();

    station.land(moved);
    station.rest(moved);
    station.drain();
    saved = copy();
  }

  assert.ok(saved.arm.holding, 'the arm held a case');

  const link = local({
    arm: 'arm-a',
    saved: saved.arm,
    joints: saved.station.telemetry?.joints,
  });
  const taken = board([], structuredClone(target));
  const again = create({
    id: 'arm-a',
    hex: HEX,
    layout: saved.station.layout,
    link,
    saved: saved.station,
  });
  const { state, cause, holding } = link.save({ worlds: false });

  assert.deepEqual(
    { state, cause, holding },
    { state: 'held', cause: 'takeover', holding: saved.arm.holding },
    'held for the takeover, the case still in the grip'
  );

  const said = texts(run(again, taken.board, taken.target));

  run(station, made, target);

  const ids = (cases: Case[]) => {
    return cases
      .map(({ id }) => {
        return id;
      })
      .sort();
  };

  assert.ok(said.includes('takeover'), 'its badge says so');
  assert.deepEqual(taken.target.queue, []);
  assert.deepEqual(ids(taken.target.cases), ids(target.cases));
});

describe('a station on the AI floor', () => {
  test('sends one goal at a time, refuses a case the policy fails on, and after 3 failures waits for the cell to change, saying so once (D368, D369)', () => {
    const loads: Plan[] = [];
    // Never moves, so every goal ends as a stall.
    const still: Network = [
      {
        weights: new Float32Array(6 * 1971),
        bias: new Float32Array(6),
        activation: null,
      },
    ];
    const {
      station,
      board: made,
      target,
    } = setup(
      ['1rf'],
      undefined,
      (wire) => {
        return {
          ...wire,
          send: (command) => {
            if (command.type === 'load') {
              loads.push(command.plan);
            }

            wire.send(command);
          },
        };
      },
      still
    );
    const notes = texts(run(station, made, target, 60));
    const goals = loads
      .map(({ instructions }) => {
        return instructions.map((step) => {
          return step.do;
        });
      })
      .filter((steps) => {
        return steps.includes('take');
      });

    assert.deepEqual(goals, [
      ['take', 'gate', 'set'],
      ['take', 'gate', 'set'],
      ['take', 'gate', 'set'],
    ]);
    assert.equal(
      notes.filter((text) => {
        return text.startsWith('gave_up 1rf');
      }).length,
      1,
      notes.join('\n')
    );
  });
});
