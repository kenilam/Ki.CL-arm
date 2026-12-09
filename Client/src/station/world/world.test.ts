import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { DECK } from 'arm/station/constants';
import { WORLD } from 'arm/station/fixture';
import { extent, move, over, remove, under } from 'arm/station/world';

describe('world', () => {
  test('a buried case has the cases above it in the way, highest first', () => {
    const above = over(WORLD, '0-1-0');

    assert.deepEqual(
      above.map(({ id }) => {
        return id;
      }),
      ['2-0-0', '2-1-0', '1-0-0']
    );
  });

  test('a case on top has nothing in the way', () => {
    assert.deepEqual(over(WORLD, '2-0-0'), []);
  });

  test('every case in the pile rests on the boards or on others', () => {
    Object.values(WORLD.cases).forEach((one) => {
      const boards = Math.abs(extent(one).min.y - DECK) < 0.01;

      assert.ok(boards || under(WORLD, one.id).length > 0, one.id);
    });
  });

  test('moving and removing change only that case', () => {
    const moved = move(WORLD, '0-0-0', { x: 9, y: 9, z: 9 });
    const removed = remove(WORLD, '0-0-0');

    assert.deepEqual(moved.cases['0-0-0'].at, { x: 9, y: 9, z: 9 });
    assert.deepEqual(WORLD.cases['0-0-0'].at, {
      x: -1.619,
      y: 0.294,
      z: -0.961,
    });
    assert.equal(removed.cases['0-0-0'], undefined);
    assert.deepEqual(
      Object.keys(removed.cases),
      Object.keys(WORLD.cases).filter((id) => {
        return id !== '0-0-0';
      })
    );
  });
});
