import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import type { Box } from 'arm/protocol';
import { THREE } from 'arm/three';

import { aim } from '.';
import * as corners from 'arm/scene/fit/corners';

const SIZE = { height: 800, width: 1400 };
const BORDER = 56;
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
const POINTS = BOXES.flatMap(corners.box);

const projected = (cover: number) => {
  const view = new THREE.PerspectiveCamera(42, SIZE.width / SIZE.height);
  const { at, radius } = aim({
    phi: PHI,
    points: POINTS,
    insets: { below: 0, border: BORDER, cover },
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
  const across = (2 * BORDER) / SIZE.width;
  const down = (2 * BORDER) / SIZE.height;
  const points = POINTS.map(({ x, y, z }) => {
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
      left: (cover < 0 ? covered - 1 : -1) + across,
      right: (cover > 0 ? 1 - covered : 1) - across,
      top: 1 - down,
      bottom: down - 1,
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
    test(`fits the boxes in the middle of the room, inside the border, with ${cover} px covered (D241)`, () => {
      const { room, x, y } = projected(cover);

      assert.ok(x.low > room.left - 1e-6 && x.high < room.right + 1e-6);
      assert.ok(y.low > room.bottom - 1e-6 && y.high < room.top + 1e-6);
      assert.ok(near(x.low + x.high, room.left + room.right));
      assert.ok(near(y.low + y.high, 0));
      assert.ok(near(x.high, room.right) || near(y.high, room.top));
    });
  }

  for (const degrees of [64, 20]) {
    test(`orbits a point inside the floor's span and never below it, ${degrees}° from straight down`, () => {
      const { at } = aim({
        phi: THREE.MathUtils.degToRad(degrees),
        points: POINTS,
        insets: { below: 0, border: BORDER, cover: 0 },
        size: SIZE,
        theta: THETA,
        view: new THREE.PerspectiveCamera(42, SIZE.width / SIZE.height),
      });

      assert.ok(at.y > -1e-6);
      assert.ok(at.x > 0 && at.x < 20 && at.z > 0 && at.z < 7);
    });
  }
});
