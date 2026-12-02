import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';

import { within, type Description } from 'arm/model/description';
import { pad } from 'arm/model/description/forward';
import { sample } from 'arm/model/description/sample';
import { solve } from 'arm/model/solvers';
import { error, numerical } from 'arm/model/solvers/numerical';

const MODELS = path.resolve(import.meta.dirname, '..');

const models = readdirSync(MODELS)
  .filter((name) => {
    return existsSync(path.join(MODELS, name, 'description.json'));
  })
  .map((name) => {
    return JSON.parse(
      readFileSync(path.join(MODELS, name, 'description.json'), 'utf8')
    ) as Description;
  });

const targets = (description: Description) => {
  return sample(description, 300, 11).map((values, index) => {
    return {
      at: pad(description, values),
      facing: ((index % 12) - 6) * 0.5,
    };
  });
};

describe("every arm model's solver", () => {
  models.forEach((description) => {
    describe(description.id, () => {
      it('brings the pad back where it was sent, inside the limits, or says no', () => {
        let solved = 0;

        targets(description).forEach((target) => {
          const values = solve(description, target);

          if (!values) {
            return;
          }

          solved++;
          assert.ok(within(description, values), 'outside the limits');
          assert.ok(
            Math.hypot(...error(description, target, values)) < 1e-6,
            `misses ${JSON.stringify(target)}`
          );
        });

        assert.ok(solved > 0, 'solves nothing');
      });

      it('says no to a pad far beyond its reach', () => {
        assert.equal(
          solve(description, { at: { x: 0, y: 1, z: 100 }, facing: 0 }),
          null
        );
      });
    });
  });
});

describe('the numerical solver', () => {
  models.forEach((description) => {
    it(`solves what ${description.id}'s own solver solves`, () => {
      const own = targets(description).filter((target) => {
        return solve(description, target);
      });
      const found = own.filter((target) => {
        const values = numerical(description, target);

        return (
          values &&
          within(description, values) &&
          Math.hypot(...error(description, target, values)) < 1e-6
        );
      });

      assert.ok(
        found.length >= own.length * 0.95,
        `${found.length} of ${own.length}`
      );
    });
  });
});
