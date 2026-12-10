import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { childCentre, childIndex } from 'arm/grid/child';
import { centre, index, neighbour, type Side, SIDES } from 'arm/grid/hex';
import * as layout from 'arm/grid/layout';
import type { Cell, Line, Target } from 'arm/hub';
import * as lines from 'arm/hub/lines';
import * as structures from 'arm/hub/structure';
import * as stations from 'arm/hub/stations';
import { forward, HOME } from 'arm/model/kinematics';
import type { Obstacle } from 'arm/protocol';

import * as pile from 'arm/client/home/context/value/pile';

import { apply, belts, landings, slots } from '.';
import { shifted } from './shifted';
import { open } from './open';
import type { Known } from './types';

const A = { q: 0, r: 0 };
const FAR = { q: 3, r: 0 };

const floor = ({
  cells,
  lines: given = [],
  targets = [],
  obstacles = [],
}: {
  cells: Cell[];
  lines?: Line[];
  targets?: Target[];
  obstacles?: Obstacle[];
}): Known => {
  const leaving = { cells: new Set<string>(), lines: new Set<string>() };
  const laid = lines.floor({ cells, lines: given });

  return {
    lines: laid,
    stations: cells.map(({ arm, hex }) => {
      return {
        arm,
        hex,
        layout: stations.layoutOf({ cells, floor: laid, leaving }, hex),
      };
    }),
    structure: { cells, lines: given, leaving },
    targets,
    obstacles,
    arms: new Map(),
  };
};

const target = (slot: Side, queue: string[] = [], parent = A): Target => {
  return {
    ...pile.pallet({ at: { parent, slot }, to: parent, count: 3 }),
    queue,
    claimed: null,
    leaving: false,
    version: 0,
  };
};

const sent = (applied: ReturnType<typeof apply>) => {
  return 'message' in applied ? applied.message : applied.reason;
};

const lone = floor({ cells: [{ hex: A, arm: 'arm-a' }] });
const free = SIDES.filter((side) => {
  return open({ side, station: lone.stations[0], ...lone });
});

describe('an arm added', () => {
  test('stands on the empty cell nearest the point, with no pallet', () => {
    const message = sent(
      apply({
        change: { type: 'add-station', at: centre(FAR), arm: 'new' },
        edit: 1,
        floor: lone,
      })
    );

    assert.deepEqual(message, {
      type: 'structure',
      edit: 1,
      cells: [
        { hex: A, arm: 'arm-a' },
        { hex: FAR, arm: 'new' },
      ],
      lines: [],
    });
  });

  test('goes past a cell with a station or an obstacle on its middle', () => {
    const { x, z } = centre(FAR);
    const message = sent(
      apply({
        change: { type: 'add-station', at: centre(A), arm: 'new' },
        edit: 1,
        floor: {
          ...lone,
          obstacles: [
            {
              id: 'o',
              shape: 'block',
              min: { x: x - 1, y: 0, z: z - 1 },
              max: { x: x + 1, y: 1, z: z + 1 },
            },
          ],
        },
      })
    );

    assert.ok(typeof message === 'object' && message.type === 'structure');
    assert.notEqual(index(message.cells[1].hex), index(A));
  });
});

describe('a pallet added', () => {
  test('is offered on every free slot round a station that loads pallets', () => {
    assert.deepEqual(
      slots(lone).map(({ at }) => {
        return at;
      }),
      free.map((slot) => {
        return { parent: A, slot };
      })
    );
  });

  test('stands on the slot it was given, with one case', () => {
    const slot = free[free.length - 1];
    const message = sent(
      apply({
        change: { type: 'add-pallet', at: { parent: A, slot } },
        edit: 1,
        floor: lone,
      })
    );

    assert.ok(typeof message === 'object' && message.type === 'place');
    assert.deepEqual(message.target.at, { parent: A, slot });
    assert.equal(message.target.cases.length, 1);
    assert.equal(message.target.count, 1);
  });

  test('is refused on a slot no station loads', () => {
    assert.equal(
      sent(
        apply({
          change: { type: 'add-pallet', at: { parent: A, slot: 0 } },
          edit: 1,
          floor: floor({ cells: [] }),
        })
      ),
      'no_slot'
    );
  });
});

describe('a belt added', () => {
  test("is offered from an arm's own cell or one beside it", () => {
    const offered = belts(lone);

    assert.ok(offered.length > 0);
    offered.forEach(({ start }) => {
      assert.ok(
        [
          A,
          ...SIDES.map((side) => {
            return neighbour(A, side);
          }),
        ].some((hex) => {
          return index(hex) === index(start);
        })
      );
    });
  });

  test('is offered from the cell of an arm that loads no belt yet', () => {
    const own = { q: -2, r: 3 };
    const offered = belts(
      floor({
        cells: [
          { hex: A, arm: 'arm-a' },
          { hex: neighbour(A, 0), arm: 'end' },
          { hex: own, arm: 'own' },
        ],
        lines: [{ id: 'belt', cells: [A, neighbour(A, 0)] }],
      })
    );

    assert.ok(
      offered.some(({ start }) => {
        return index(start) === index(own);
      })
    );
  });

  test('is offered nowhere when the only arm with no pallet stands within reach of a belt, which it then loads', () => {
    const near = floor({
      cells: [
        { hex: A, arm: 'arm-a' },
        { hex: neighbour(A, 0), arm: 'end' },
        { hex: { q: 1, r: -1 }, arm: 'near' },
      ],
      lines: [{ id: 'belt', cells: [A, neighbour(A, 0)] }],
    });

    assert.deepEqual(
      near.stations.at(-1)?.layout.belts.map(({ id }) => {
        return id;
      }),
      ['belt']
    );
    assert.deepEqual(belts(near), []);
  });

  test('is laid where it was given, its pickup arm on its last cell', () => {
    const [{ length, side, start }] = belts(lone);
    const message = sent(
      apply({
        change: {
          type: 'add-belt',
          start,
          side,
          length,
          line: 'belt',
          arm: 'end',
        },
        edit: 1,
        floor: lone,
      })
    );

    assert.ok(typeof message === 'object' && message.type === 'structure');
    assert.equal(index(message.lines[0].cells[0]), index(start));
    assert.deepEqual(message.cells.at(-1)?.arm, 'end');
  });

  test('is refused where no arm on the floor loads it', () => {
    assert.equal(
      sent(
        apply({
          change: {
            type: 'add-belt',
            start: FAR,
            side: 0,
            length: 2,
            line: 'belt',
            arm: 'end',
          },
          edit: 1,
          floor: lone,
        })
      ),
      'unworked'
    );
  });

  test('is offered nowhere when every arm already works a belt', () => {
    assert.deepEqual(
      belts(
        floor({
          cells: [
            { hex: A, arm: 'arm-a' },
            { hex: neighbour(A, 0), arm: 'end' },
          ],
          lines: [{ id: 'belt', cells: [A, neighbour(A, 0)] }],
        })
      ),
      []
    );
  });
});

describe('a belt changed', () => {
  const belted = floor({
    cells: [
      { hex: FAR, arm: 'arm-a' },
      { hex: neighbour(FAR, 0), arm: 'end' },
    ],
    lines: [{ id: 'belt', cells: [FAR, neighbour(FAR, 0)] }],
  });

  test('takes a new length out the same way', () => {
    const message = sent(
      apply({
        change: {
          type: 'length-belt',
          id: 'belt',
          length: 3,
          line: 'longer',
          arm: 'new-end',
        },
        edit: 1,
        floor: belted,
      })
    );

    assert.ok(typeof message === 'object' && message.type === 'redraw');
    assert.deepEqual(message.line.cells.map(index), [
      index(FAR),
      index(neighbour(FAR, 0)),
      index(neighbour(neighbour(FAR, 0), 0)),
    ]);
  });

  test('is refused where an obstacle stands in its way', () => {
    const { x, z } = centre(neighbour(neighbour(FAR, 0), 0));

    assert.equal(
      sent(
        apply({
          change: {
            type: 'length-belt',
            id: 'belt',
            length: 3,
            line: 'longer',
            arm: 'new-end',
          },
          edit: 1,
          floor: {
            ...belted,
            obstacles: [
              {
                id: 'o',
                shape: 'block',
                min: { x: x - 0.2, y: 0, z: z - 0.2 },
                max: { x: x + 0.2, y: 1, z: z + 0.2 },
              },
            ],
          },
        })
      ),
      'blocked'
    );
  });

  test("is refused where it would move a station's buffer onto its pallet", () => {
    const end = { hex: neighbour(A, 3), arm: 'end' };
    const laid = structures.proposed(
      structures.next(
        lone.structure,
        [{ hex: A, arm: 'arm-a' }, end],
        [{ id: 'new', cells: [A, end.hex] }]
      )
    );
    const moves = (targets: Target[]) => {
      return shifted({ floor: { ...lone, targets }, laid });
    };

    assert.equal(moves([target(2)]), true);
    assert.equal(moves([target(0)]), false);
  });

  test('leaves the belt when its station goes', () => {
    const message = sent(
      apply({
        change: { type: 'delete-station', hex: FAR },
        edit: 1,
        floor: belted,
      })
    );

    assert.ok(typeof message === 'object' && message.type === 'structure');
    assert.deepEqual(message.lines, belted.structure.lines);
  });
});

describe('an arm moved', () => {
  const belted = floor({
    cells: [
      { hex: A, arm: 'arm-a' },
      { hex: neighbour(A, 0), arm: 'end' },
    ],
    lines: [{ id: 'belt', cells: [A, neighbour(A, 0)] }],
  });
  const move = ({
    id,
    on,
    to = FAR,
  }: {
    id: string;
    on: Known;
    to?: typeof FAR;
  }) => {
    return sent(
      apply({
        change: { type: 'relocate', kind: 'arm', id, to },
        edit: 1,
        floor: on,
      })
    );
  };

  test('goes to a free cell with the pallets in its cell, in one message', () => {
    assert.deepEqual(
      move({ id: 'arm-a', on: { ...lone, targets: [target(free[0])] } }),
      { type: 'relocate', edit: 1, kind: 'arm', id: 'arm-a', to: FAR }
    );
  });

  test('stays while a pallet in its cell has a case queued (D164)', () => {
    assert.equal(
      move({ id: 'arm-a', on: { ...lone, targets: [target(free[0], ['c'])] } }),
      'working'
    );
  });

  test('takes the belt it loads and the arm at its end with it, in one message', () => {
    assert.deepEqual(move({ id: 'arm-a', on: belted }), {
      type: 'relocate',
      edit: 1,
      kind: 'arm',
      id: 'arm-a',
      to: FAR,
    });
  });

  test("is refused at a belt's end or under an obstacle, and takes every arm loading its belt", () => {
    const { x, z } = centre(FAR);
    const box: Obstacle = {
      id: 'box',
      shape: 'block',
      min: { x: x - 0.5, y: 0, z: z - 0.5 },
      max: { x: x + 0.5, y: 1, z: z + 0.5 },
    };
    const along = [A, neighbour(A, 0), neighbour(neighbour(A, 0), 0)];
    const shared = floor({
      cells: [
        { hex: along[0], arm: 'arm-a' },
        { hex: along[1], arm: 'arm-b' },
        { hex: along[2], arm: 'end' },
      ],
      lines: [{ id: 'belt', cells: along }],
    });

    assert.equal(move({ id: 'end', on: belted }), 'end_arm');
    assert.deepEqual(move({ id: 'arm-a', on: shared, to: { q: -3, r: 0 } }), {
      type: 'relocate',
      edit: 1,
      kind: 'arm',
      id: 'arm-a',
      to: { q: -3, r: 0 },
    });
    assert.equal(
      move({ id: 'arm-a', on: { ...lone, obstacles: [box] } }),
      'blocked'
    );
  });

  test('on its own goes across a belt from its loaders, unless its pallet would stand under the belt', () => {
    const along = Array.from({ length: 8 }, (_, q) => {
      return { q, r: 0 };
    });
    const at = { q: 5, r: 2 };
    const across = floor({
      cells: [
        { hex: along[0], arm: 'arm-0' },
        { hex: along[1], arm: 'arm-1' },
        { hex: along[2], arm: 'arm-2' },
        { hex: along[7], arm: 'end' },
        { hex: at, arm: 'arm-a' },
      ],
      lines: [{ id: 'belt', cells: along }],
    });
    const to = { q: 4, r: -1 };

    assert.deepEqual(
      move({
        id: 'arm-a',
        on: { ...across, targets: [target(0, [], at)] },
        to,
      }),
      { type: 'relocate', edit: 1, kind: 'arm', id: 'arm-a', to }
    );
    assert.equal(
      move({
        id: 'arm-a',
        on: { ...across, targets: [target(4, [], at)] },
        to,
      }),
      'slot_taken'
    );
  });

  test('is offered the free cell nearest a point, its own among them', () => {
    const find = landings.unit({ floor: lone, id: 'arm-a', kind: 'arm' });

    assert.deepEqual(find({ at: centre(A), within: Infinity })?.to, A);
    assert.deepEqual(find({ at: centre(FAR), within: Infinity })?.to, FAR);
  });
});

describe('a pallet moved', () => {
  const [from, to] = free;
  const move = (queue: string[] = []) => {
    return sent(
      apply({
        change: {
          type: 'move-pallet',
          id: target(from).id,
          at: { parent: A, slot: to },
        },
        edit: 1,
        floor: { ...lone, targets: [target(from, queue)] },
      })
    );
  };

  test("goes to a free slot, taking that slot's id and keeping its count, its cases and the slot they came from", () => {
    const placed = target(from);
    const message = sent(
      apply({
        change: {
          type: 'move-pallet',
          id: placed.id,
          at: { parent: A, slot: to },
        },
        edit: 1,
        floor: { ...lone, targets: [placed] },
      })
    );

    assert.ok(typeof message === 'object' && message.type === 'move');

    const [moved] = message.moves;

    assert.equal(moved.from, placed.id);
    assert.equal(moved.target.id, childIndex({ parent: A, slot: to }));
    assert.equal(moved.target.count, 3);
    assert.deepEqual(moved.target.cases, placed.cases);
    assert.equal(moved.target.seed, placed.id);
  });

  test('back on the slot its pile came from, carries no seed', () => {
    const away = {
      ...target(to),
      cases: target(from).cases,
      seed: target(from).id,
    };
    const message = sent(
      apply({
        change: {
          type: 'move-pallet',
          id: away.id,
          at: { parent: A, slot: from },
        },
        edit: 1,
        floor: { ...lone, targets: [away] },
      })
    );

    assert.ok(typeof message === 'object' && message.type === 'move');
    assert.equal(message.moves[0].target.id, target(from).id);
    assert.equal(message.moves[0].target.seed, undefined);
  });

  test('is refused while cases on it are queued', () => {
    assert.equal(move(['x']), 'working');
  });
});

describe('a belt moved', () => {
  const end = neighbour(FAR, 0);
  const belted = floor({
    cells: [
      { hex: FAR, arm: 'arm-a' },
      { hex: end, arm: 'end' },
    ],
    lines: [{ id: 'belt', cells: [FAR, end] }],
  });
  const find = landings.unit({ floor: belted, id: 'belt', kind: 'belt' });
  const to = neighbour(FAR, 5);

  test('is offered its own first cell and others, the arm that loads it and the one at its end moved with it', () => {
    const spot = find({ at: centre(to), within: Infinity });

    assert.deepEqual(find({ at: centre(FAR), within: Infinity })?.to, FAR);
    assert.deepEqual(spot?.to, to);
    assert.deepEqual(spot?.cells, [
      { hex: to, arm: 'arm-a' },
      { hex: neighbour(to, 0), arm: 'end' },
    ]);
  });

  test('starts from its new first cell with its unit, in one message', () => {
    assert.deepEqual(
      sent(
        apply({
          change: { type: 'relocate', kind: 'belt', id: 'belt', to },
          edit: 1,
          floor: belted,
        })
      ),
      { type: 'relocate', edit: 1, kind: 'belt', id: 'belt', to }
    );
  });

  test('is refused where an obstacle stands on a cell of its unit', () => {
    const { x, z } = centre(neighbour(to, 0));
    const box: Obstacle = {
      id: 'box',
      shape: 'block',
      min: { x: x - 0.5, y: 0, z: z - 0.5 },
      max: { x: x + 0.5, y: 1, z: z + 0.5 },
    };

    assert.equal(
      sent(
        apply({
          change: { type: 'relocate', kind: 'belt', id: 'belt', to },
          edit: 1,
          floor: { ...belted, obstacles: [box] },
        })
      ),
      'blocked'
    );
  });
});

describe('an obstacle kept clear of everything (D166)', () => {
  const [first, second] = free;
  const crate = ({
    x,
    y = 0.5,
    z,
  }: {
    x: number;
    y?: number;
    z: number;
  }): Obstacle => {
    return {
      id: 'crate',
      shape: 'block',
      min: { x: x - 0.2, y: y - 0.5, z: z - 0.2 },
      max: { x: x + 0.2, y: y + 0.5, z: z + 0.2 },
    };
  };
  const over = (slot: Side, parent = A) => {
    return crate(childCentre({ parent, slot }));
  };

  test('keeps a pallet off a slot under an obstacle, added or moved', () => {
    const blocked = { ...lone, obstacles: [over(first)] };

    assert.ok(
      !slots(blocked).some(({ at }) => {
        return at.slot === first;
      })
    );
    assert.equal(
      sent(
        apply({
          change: { type: 'add-pallet', at: { parent: A, slot: first } },
          edit: 1,
          floor: blocked,
        })
      ),
      'no_slot'
    );
    assert.equal(
      sent(
        apply({
          change: {
            type: 'move-pallet',
            id: target(second).id,
            at: { parent: A, slot: first },
          },
          edit: 1,
          floor: { ...blocked, targets: [target(second)] },
        })
      ),
      'no_slot'
    );
  });

  test("doesn't count an obstacle already over a pallet against a change that puts nothing in it", () => {
    const message = sent(
      apply({
        change: { type: 'add-pallet', at: { parent: A, slot: second } },
        edit: 1,
        floor: { ...lone, targets: [target(first)], obstacles: [over(first)] },
      })
    );

    assert.ok(typeof message === 'object' && message.type === 'place');
  });

  test("refuses a belt laid through an obstacle over no cell's middle", () => {
    const [{ length, side, start }] = belts(lone);
    const change = {
      type: 'add-belt' as const,
      start,
      side,
      length,
      line: 'new',
      arm: 'end',
    };
    const along = Array.from({ length: length - 1 }).reduce<(typeof start)[]>(
      (cells) => {
        return [...cells, neighbour(cells[cells.length - 1], side)];
      },
      [start]
    );
    const [laid] = lines
      .floor({
        cells: [...lone.structure.cells, { hex: along.at(-1)!, arm: 'end' }],
        lines: [{ id: 'new', cells: along }],
      })
      .filter(({ id }) => {
        return id === 'new';
      });
    const middle = laid.start + (laid.end - laid.start) / 2;
    const point = {
      x: laid.origin.x + middle * Math.cos(laid.heading),
      z: laid.origin.z + middle * Math.sin(laid.heading),
    };

    assert.equal(
      sent(
        apply({
          change,
          edit: 1,
          floor: { ...lone, obstacles: [crate(point)] },
        })
      ),
      'blocked'
    );
    assert.equal(
      typeof sent(apply({ change, edit: 1, floor: lone })),
      'object'
    );
  });

  test('refuses moving an arm whose pallet would land in an obstacle, and offers no landing there', () => {
    const on = {
      ...lone,
      targets: [target(first)],
      obstacles: [over(first, FAR)],
    };

    assert.equal(
      sent(
        apply({
          change: { type: 'relocate', kind: 'arm', id: 'arm-a', to: FAR },
          edit: 1,
          floor: on,
        })
      ),
      'blocked'
    );
    assert.equal(
      landings.unit({ floor: on, id: 'arm-a', kind: 'arm' })({
        at: centre(FAR),
        within: 0.1,
      }),
      null
    );
  });

  test('refuses moving an arm whose links, as it last reported them, would meet an obstacle there', () => {
    const pad = forward(HOME);
    const { x, z } = centre(FAR);
    const on = {
      ...lone,
      obstacles: [crate({ x: x + pad.x, y: pad.y, z: z + pad.z })],
    };
    const change = {
      type: 'relocate' as const,
      kind: 'arm' as const,
      id: 'arm-a',
      to: FAR,
    };
    const posed = new Map([
      ['arm-a', { cases: [], outbound: [], joints: HOME }],
    ]);

    assert.equal(typeof sent(apply({ change, edit: 1, floor: on })), 'object');
    assert.equal(
      sent(apply({ change, edit: 1, floor: { ...on, arms: posed } })),
      'blocked'
    );
  });
});

describe('a buffer kept where a floor rebuilt from the draft puts it (D168)', () => {
  const side = SIDES.find((one) => {
    return layout.on(lone.stations[0].layout.buffer, one);
  })!;
  const next = neighbour(A, side);
  // An arm added at the cell its buffer faces lands there, or on the nearest cell that takes it.
  const lands = (floor: Known) => {
    const message = sent(
      apply({
        change: { type: 'add-station', at: centre(next), arm: 'new' },
        edit: 1,
        floor,
      })
    );

    assert.ok(typeof message === 'object' && message.type === 'structure');

    return index(
      message.cells.find(({ arm }) => {
        return arm === 'new';
      })!.hex
    );
  };
  const moved = () => {
    const laid = structures.proposed(
      structures.next(
        lone.structure,
        [
          { hex: A, arm: 'arm-a' },
          { hex: next, arm: 'new' },
        ],
        []
      )
    );

    return SIDES.find((one) => {
      return layout.on(laid.layouts.get(index(A))!.buffer, one);
    })!;
  };

  test('moves a buffer that an arm added beside it faces', () => {
    assert.notEqual(moved(), side);
    assert.equal(lands(lone), index(next));
  });

  test('keeps an arm off the cell where it would move a buffer onto a pallet', () => {
    assert.notEqual(
      lands({ ...lone, targets: [target(moved())] }),
      index(next)
    );
  });

  test('keeps an arm off the cell where it would move a buffer off a case set aside on it', () => {
    const [x, y, z] = layout.slot(side);
    const [aside] = target(0).cases;

    assert.notEqual(
      lands({
        ...lone,
        arms: new Map([
          [
            'arm-a',
            {
              cases: [{ ...aside, at: { x, y, z } }],
              outbound: [],
              joints: null,
            },
          ],
        ]),
      }),
      index(next)
    );
  });
});
