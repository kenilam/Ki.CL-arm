import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { index } from 'arm/grid/hex';
import type { Cell, Line } from 'arm/hub';
import * as lines from 'arm/hub/lines';
import * as stations from 'arm/hub/stations';

import { wanted } from 'arm/client/home/context/value/wanted';

import { lay, without } from '.';

const A = { q: 0, r: 0 };
const B = { q: 1, r: 0 };
const C = { q: 2, r: 0 };
const ACROSS = { q: 2, r: -1 };
const ABOVE = { q: 1, r: -1 };

const NEW = { line: 'drawn', arm: 'arm-new' };

const floor = ({
  cells,
  lines: given,
  leaving = { cells: new Set(), lines: new Set() },
}: {
  cells: Cell[];
  lines: Line[];
  leaving?: { cells: Set<string>; lines: Set<string> };
}) => {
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
    targets: [],
    obstacles: [],
    arms: new Map(),
  };
};

const draw = ({
  belt,
  floor: given,
}: {
  belt: Omit<Parameters<typeof lay>[0]['belt'], 'line' | 'arm'>;
  floor: ReturnType<typeof floor>;
}) => {
  return lay({
    belt: { ...belt, ...NEW },
    before: wanted(given.structure),
    floor: given,
  });
};

const reason = (drawn: ReturnType<typeof lay>) => {
  return drawn.reason ?? null;
};

describe('a belt laid', () => {
  test('runs its length from the station, with a new arm on its last cell', () => {
    const drawn = draw({
      belt: { start: A, side: 0, length: 3 },
      floor: floor({ cells: [{ hex: A, arm: 'arm-a' }], lines: [] }),
    });

    assert.ok(!drawn.reason);
    assert.deepEqual(drawn.lines, [{ id: 'drawn', cells: [A, B, C] }]);
    assert.deepEqual(drawn.cells, [
      { hex: A, arm: 'arm-a' },
      { hex: C, arm: 'arm-new' },
    ]);
    assert.deepEqual(drawn.joining, []);
  });

  test('starts in a cell with no station, worked by its pickup arm alone', () => {
    const drawn = draw({
      belt: { start: A, side: 0, length: 2 },
      floor: floor({ cells: [], lines: [] }),
    });

    assert.ok(!drawn.reason);
    assert.deepEqual(drawn.cells, [{ hex: B, arm: 'arm-new' }]);
  });

  test('is refused when it ends on a station', () => {
    const drawn = draw({
      belt: { start: A, side: 0, length: 2 },
      floor: floor({
        cells: [
          { hex: A, arm: 'arm-a' },
          { hex: B, arm: 'arm-b' },
        ],
        lines: [],
      }),
    });

    assert.equal(reason(drawn), 'cell_shared');
  });

  test('is refused when another station stands at its end', () => {
    const drawn = draw({
      belt: { start: A, side: 0, length: 2 },
      floor: floor({
        cells: [
          { hex: A, arm: 'arm-a' },
          { hex: ACROSS, arm: 'arm-b' },
        ],
        lines: [],
      }),
    });

    assert.equal(reason(drawn), 'end_shared');
  });

  test('takes in a station beside it that works no belt', () => {
    const drawn = draw({
      belt: { start: A, side: 0, length: 3 },
      floor: floor({
        cells: [
          { hex: A, arm: 'arm-a' },
          { hex: ACROSS, arm: 'arm-b' },
        ],
        lines: [],
      }),
    });

    assert.ok(!drawn.reason);
    assert.deepEqual(drawn.joining, [ACROSS]);
  });

  test('is refused past a station that works another belt', () => {
    const drawn = draw({
      belt: { start: A, side: 0, length: 3 },
      floor: floor({
        cells: [
          { hex: A, arm: 'arm-a' },
          { hex: ABOVE, arm: 'arm-b' },
          { hex: ACROSS, arm: 'arm-c' },
        ],
        lines: [{ id: 'belt-1', cells: [ABOVE, ACROSS] }],
      }),
    });

    assert.equal(reason(drawn), 'passes_station');
  });
});

describe('a belt laid where another was deleted', () => {
  const draining = floor({
    cells: [
      { hex: A, arm: 'arm-a' },
      { hex: B, arm: 'arm-b' },
    ],
    lines: [{ id: 'belt-1', cells: [A, B] }],
    leaving: { cells: new Set([index(B)]), lines: new Set(['belt-1']) },
  });

  test('runs where it stays clear of the old belt while that drains', () => {
    const drawn = draw({
      belt: { start: A, side: 3, length: 2 },
      floor: draining,
    });

    assert.ok(!drawn.reason);
  });

  test('is refused where it crosses the old belt while that drains', () => {
    const drawn = draw({
      belt: { start: A, side: 0, length: 3 },
      floor: draining,
    });

    assert.equal(reason(drawn), 'crossing');
  });
});

describe('a belt deleted', () => {
  test('goes with its end arm', () => {
    const { stations: laid, structure } = floor({
      cells: [
        { hex: A, arm: 'arm-a' },
        { hex: B, arm: 'arm-b' },
      ],
      lines: [{ id: 'belt-1', cells: [A, B] }],
    });

    assert.deepEqual(without({ ...structure, id: 'belt-1', stations: laid }), {
      cells: [{ hex: A, arm: 'arm-a' }],
      lines: [],
    });
  });
});
