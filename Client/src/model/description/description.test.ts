import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import * as chain from 'arm/model/description/chain';
import * as joints from 'arm/model/description/joints';
import * as parse from 'arm/model/description/parse';
import * as folders from 'arm/model/folders';

describe('every arm model', () => {
  it('has at least one model folder', () => {
    assert.ok(folders.names().length > 0);
  });

  folders.names().forEach((name) => {
    describe(name, () => {
      const description = parse.read({
        urdf: folders.read({ name, file: 'robot.urdf' }),
        sidecar: JSON.parse(folders.read({ name, file: 'sidecar.json' })),
      });

      it('has a description.json made from its URDF and sidecar (run make describe)', () => {
        assert.deepEqual(
          JSON.parse(folders.read({ name, file: 'description.json' })),
          description
        );
      });

      it('is named after its folder', () => {
        assert.equal(description.id, name);
      });

      it('gives every moving joint a speed and an acceleration, and every revolute joint its limits', () => {
        joints
          .movable({ description })
          .forEach(({ name: joint, type, limit }) => {
            assert.ok(limit && limit.velocity > 0, `${joint} has no speed`);
            assert.ok(limit.acceleration > 0, `${joint} has no acceleration`);

            if (type !== 'revolute') {
              return;
            }

            assert.ok(
              limit.lower !== undefined &&
                limit.upper !== undefined &&
                limit.lower < limit.upper,
              `${joint} has no range`
            );
          });
      });

      it('puts the pad somewhere real at angles across its limits', () => {
        joints.sample({ description, count: 200 }).forEach((values) => {
          const { x, y, z } = chain.pad({ description, values });

          assert.ok([x, y, z].every(Number.isFinite));
        });
      });
    });
  });
});
