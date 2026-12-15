import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import * as hex from 'arm/grid/hex';
import { LINK } from 'arm/model/kinematics';

import { station } from './station';

const AT = { q: 1, r: -1 };

describe('station', () => {
  test("gives its hex's own corners, at the floor and as tall as the arm stands at rest (D241)", () => {
    const corners = station(
      { stations: [{ arm: 'arm', hex: AT }] } as unknown as Parameters<
        typeof station
      >[0],
      'arm'
    );
    const middle = hex.centre(AT);

    assert.ok(corners?.length);
    corners!.forEach(({ x, y, z }) => {
      assert.ok(
        Math.abs(Math.hypot(x - middle.x, z - middle.z) - hex.RADIUS) < 1e-9
      );
      assert.ok(y === 0 || y === LINK.base + LINK.upper);
    });
  });

  test('gives nothing for an arm that is on no list', () => {
    assert.equal(
      station(
        { stations: [] } as unknown as Parameters<typeof station>[0],
        'gone'
      ),
      null
    );
  });
});
