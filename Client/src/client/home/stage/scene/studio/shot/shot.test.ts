import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { THREE } from 'arm/three';

import { fitted } from './fitted';
import { upright } from './upright';

describe('upright', () => {
  test('turns the rows read from the bottom up into rows from the top', () => {
    // Two rows of two pixels, the bottom row first.
    const pixels = new Uint8Array([
      10, 20, 30, 255, 40, 50, 60, 255, 70, 80, 90, 255, 100, 110, 120, 255,
    ]);

    assert.deepEqual(
      [...upright({ pixels, size: 2 })],
      [70, 80, 90, 255, 100, 110, 120, 255, 10, 20, 30, 255, 40, 50, 60, 255]
    );
  });

  test('gives an edge pixel its own colour back, and leaves an empty one empty', () => {
    const pixels = new Uint8Array([100, 50, 0, 128]);

    assert.deepEqual([...upright({ pixels, size: 1 })], [199, 100, 0, 128]);
    assert.deepEqual(
      [...upright({ pixels: new Uint8Array([0, 0, 0, 0]), size: 1 })],
      [0, 0, 0, 0]
    );
  });
});

describe('fitted', () => {
  const box = ({ size, at }: { size: number[]; at: number[] }) => {
    const group = new THREE.Group();
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size));

    mesh.position.set(at[0], at[1], at[2]);
    group.add(mesh);
    group.updateMatrixWorld();

    return { group, mesh };
  };

  const extent = ({ group, mesh }: ReturnType<typeof box>) => {
    const camera = fitted(group);
    const corners = new THREE.Box3()
      .setFromObject(mesh)
      .getSize(new THREE.Vector3());
    const seen = [-1, 1].flatMap((x) => {
      return [-1, 1].flatMap((y) => {
        return [-1, 1].map((z) => {
          return new THREE.Vector3(
            (x * corners.x) / 2 + mesh.position.x,
            (y * corners.y) / 2 + mesh.position.y,
            (z * corners.z) / 2 + mesh.position.z
          ).project(camera);
        });
      });
    });

    return Math.max(
      ...seen.flatMap(({ x, y }) => {
        return [Math.abs(x), Math.abs(y)];
      })
    );
  };

  test('fills 85% of the picture, wherever the subject stands', () => {
    [
      box({ size: [1, 1, 1], at: [0, 0, 0] }),
      box({ size: [8, 0.5, 0.7], at: [6, 0.3, -2] }),
    ].forEach((subject) => {
      assert.ok(Math.abs(extent(subject) - 0.85) < 1e-6);
    });
  });

  test("leaves out what isn't drawn", () => {
    const subject = box({ size: [1, 1, 1], at: [0, 0, 0] });
    const hidden = new THREE.Mesh(new THREE.SphereGeometry(5));

    hidden.visible = false;
    subject.group.add(hidden);
    subject.group.updateMatrixWorld();

    assert.ok(Math.abs(extent(subject) - 0.85) < 1e-6);
  });
});
