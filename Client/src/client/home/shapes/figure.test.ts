import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { THREE } from 'arm/three';
import { BODY } from 'arm/walker';

import { figure } from './figure';

describe('figure', () => {
  test('stands on the floor within the body the hub walks, as tall as it and no wider (D188)', () => {
    const { group } = figure(new THREE.MeshBasicMaterial());
    const bounds = new THREE.Box3().setFromObject(group);

    assert.ok(Math.abs(bounds.min.y) < 0.01, `feet at ${bounds.min.y}`);
    assert.ok(
      Math.abs(bounds.max.y - BODY.height) < 0.01,
      `head at ${bounds.max.y}`
    );
    assert.ok(
      Math.max(-bounds.min.x, bounds.max.x, -bounds.min.z, bounds.max.z) <=
        BODY.radius
    );
  });
});
