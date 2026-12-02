import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import * as joints from 'arm/model/description/joints';
import * as folders from 'arm/model/folders';
import * as solvers from 'arm/model/solvers';
import { measure } from 'arm/model/solvers/numerical/error';
import * as targets from 'arm/model/solvers/targets';

describe("every arm model's solver", () => {
  folders.descriptions().forEach((description) => {
    describe(description.id, () => {
      it('brings the pad back where it was sent, inside the limits, or says no', () => {
        const solved = targets.sampled({ description }).filter((target) => {
          const values = solvers.solve({ description, target });

          if (!values) {
            return false;
          }

          assert.ok(
            joints.within({ description, values }),
            'outside the limits'
          );
          assert.ok(
            Math.hypot(...measure({ description, target, values })) < 1e-6,
            `misses ${JSON.stringify(target)}`
          );

          return true;
        });

        assert.ok(solved.length > 0, 'solves nothing');
      });

      it('says no to a pad far beyond its reach', () => {
        const target = { at: { x: 0, y: 1, z: 100 }, facing: 0 };

        assert.equal(solvers.solve({ description, target }), null);
      });
    });
  });
});
