import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import * as hex from 'arm/grid/hex';
import type { Box } from 'arm/protocol';
import { THREE } from 'arm/three';

import { aim } from '.';
import { corners } from 'arm/client/home/stage/scene/view/boxes';

const SIZE = { height: 800, width: 1400 };
const PHI = THREE.MathUtils.degToRad(64);
const THETA = THREE.MathUtils.degToRad(17);
const BOXES: Box[] = [
  { id: 'a', min: { x: 0, y: 0, z: 0 }, max: { x: 4, y: 2, z: 4 } },
  {
    id: 'b',
    min: { x: 18, y: 0, z: 6 },
    max: { x: 20, y: 0.8, z: 7 },
    yaw: 0.4,
  },
];
const GROWN = BOXES.map(({ max, min, ...box }) => {
  const by = (corner: Box['min'], sign: number) => {
    return {
      x: corner.x + sign * hex.RADIUS,
      y: corner.y + sign * hex.RADIUS,
      z: corner.z + sign * hex.RADIUS,
    };
  };

  return { ...box, min: by(min, -1), max: by(max, 1) };
}).flatMap(corners);

// The grown corners on the screen, the view placed and turned as the page does, its middle moved into the room beside the panel, and that room's edges.
const projected = (cover: number) => {
  const view = new THREE.PerspectiveCamera(42, SIZE.width / SIZE.height);
  const { at, radius } = aim({
    boxes: BOXES,
    cover,
    phi: PHI,
    size: SIZE,
    theta: THETA,
    view,
  });

  view.position.setFromSphericalCoords(radius, PHI, THETA).add(at);
  view.lookAt(at);
  view.setViewOffset(
    SIZE.width,
    SIZE.height,
    cover / 2,
    0,
    SIZE.width,
    SIZE.height
  );
  view.updateMatrixWorld();

  const covered = (2 * Math.abs(cover)) / SIZE.width;
  const points = GROWN.map(({ x, y, z }) => {
    return new THREE.Vector3(x, y, z).project(view);
  });
  const ends = (axis: 'x' | 'y') => {
    const values = points.map((point) => {
      return point[axis];
    });

    return { low: Math.min(...values), high: Math.max(...values) };
  };

  return {
    at,
    room: {
      left: cover < 0 ? covered - 1 : -1,
      right: cover > 0 ? 1 - covered : 1,
    },
    x: ends('x'),
    y: ends('y'),
  };
};

const near = (a: number, b: number) => {
  return Math.abs(a - b) < 1e-6;
};

describe('aim', () => {
  for (const cover of [0, 500, -500]) {
    test(`fits the grown boxes in the middle of the room, with ${cover} px covered`, () => {
      const { room, x, y } = projected(cover);

      assert.ok(x.low > room.left - 1e-6 && x.high < room.right + 1e-6);
      assert.ok(y.low > -1 - 1e-6 && y.high < 1 + 1e-6);
      assert.ok(near(x.low + x.high, room.left + room.right));
      assert.ok(near(y.low + y.high, 0));
      assert.ok(near(x.high, room.right) || near(y.high, 1));
    });
  }

  test('orbits a point on the floor below the boxes, seen from above', () => {
    const { at } = projected(0);

    assert.ok(near(at.y, 0));
    assert.ok(at.x > 0 && at.x < 20 && at.z > 0 && at.z < 7);
  });
});
