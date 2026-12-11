import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { centre, type Hex } from 'arm/grid/hex';
import * as lines from 'arm/hub/lines';

import { pick } from './pick';
import { rank } from './rank';
import { units } from './units';

const along = (q: number): Hex => {
  return { q, r: 0 };
};

const unit = (name: string, cells: number[]) => {
  return cells.map((q, order) => {
    return { hex: along(q), arm: `${name}-${order}` };
  });
};

describe('the units that run under the cap (D187)', () => {
  test('a belt joins the arms that work it into one unit, and an arm on no belt is a unit alone', () => {
    const cells = [
      { hex: along(0), arm: 'a' },
      { hex: along(1), arm: 'b' },
      { hex: along(6), arm: 'c' },
    ];
    const found = units({
      cells,
      floor: lines.floor({
        cells,
        lines: [{ id: 'line', cells: [along(0), along(1)] }],
      }),
    });

    assert.deepEqual(
      found
        .map((one) => {
          return one
            .map(({ arm }) => {
              return arm;
            })
            .sort();
        })
        .sort(),
      [['a', 'b'], ['c']]
    );
  });

  test('with no cap every unit runs', () => {
    assert.equal(
      pick({
        ranked: rank({
          units: [unit('near', [0, 1]), unit('far', [6])],
          at: centre(along(0)),
        }),
        cap: Infinity,
      }).size,
      0
    );
  });

  test('the units nearest the view run first, whole', () => {
    const waiting = pick({
      ranked: rank({
        units: [unit('near', [0, 1]), unit('far', [6])],
        at: centre(along(6)),
      }),
      cap: 2,
    });

    assert.deepEqual([...waiting].sort(), ['near-0', 'near-1']);
  });

  test('no unit runs past the first one that does not fit, even one that would', () => {
    const waiting = pick({
      ranked: rank({
        units: [unit('first', [0]), unit('big', [3, 4, 5]), unit('last', [9])],
        at: centre(along(0)),
      }),
      cap: 3,
    });

    assert.deepEqual([...waiting].sort(), [
      'big-0',
      'big-1',
      'big-2',
      'last-0',
    ]);
  });

  test('the nearest unit runs even when it alone is over the cap', () => {
    const waiting = pick({
      ranked: rank({
        units: [unit('big', [0, 1, 2]), unit('far', [9])],
        at: centre(along(0)),
      }),
      cap: 1,
    });

    assert.deepEqual([...waiting], ['far-0']);
  });
});
