import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';

import { movable } from 'arm/model/description';
import { pad } from 'arm/model/description/forward';
import { parse } from 'arm/model/description/parse';
import { sample } from 'arm/model/description/sample';

const MODELS = path.resolve(import.meta.dirname, '..');

const read = (folder: string, file: string) => {
  return readFileSync(path.join(MODELS, folder, file), 'utf8');
};

const folders = readdirSync(MODELS).filter((name) => {
  return existsSync(path.join(MODELS, name, 'robot.urdf'));
});

describe('every arm model', () => {
  it('has at least one model folder', () => {
    assert.ok(folders.length > 0);
  });

  folders.forEach((folder) => {
    describe(folder, () => {
      const description = parse(
        read(folder, 'robot.urdf'),
        JSON.parse(read(folder, 'sidecar.json'))
      );

      it('has a description.json made from its URDF and sidecar (run make describe)', () => {
        assert.deepEqual(
          JSON.parse(read(folder, 'description.json')),
          description
        );
      });

      it('is named after its folder', () => {
        assert.equal(description.id, folder);
      });

      it('gives every moving joint a speed, and every revolute joint its limits', () => {
        movable(description).forEach(({ name, type, limit }) => {
          assert.ok(limit && limit.velocity > 0, `${name} has no speed`);

          if (type === 'revolute') {
            assert.ok(
              limit.lower !== undefined &&
                limit.upper !== undefined &&
                limit.lower < limit.upper,
              `${name} has no range`
            );
          }
        });
      });

      it('puts the pad somewhere real at angles across its limits', () => {
        sample(description, 200).forEach((values) => {
          const { x, y, z } = pad(description, values);

          assert.ok([x, y, z].every(Number.isFinite));
        });
      });
    });
  });
});
