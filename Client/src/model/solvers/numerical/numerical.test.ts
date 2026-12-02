import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import * as joints from 'arm/model/description/joints';
import * as folders from 'arm/model/folders';
import * as solvers from 'arm/model/solvers';
import * as numerical from 'arm/model/solvers/numerical';
import { measure } from 'arm/model/solvers/numerical/error';
import * as targets from 'arm/model/solvers/targets';

describe('the numerical solver', () => {
  folders.descriptions().forEach((description) => {
    it(`solves what ${description.id}'s own solver solves`, () => {
      const own = targets.sampled({ description }).filter((target) => {
        return solvers.solve({ description, target });
      });
      const found = own.filter((target) => {
        const values = numerical.solve({ description, target });

        return (
          values !== null &&
          joints.within({ description, values }) &&
          Math.hypot(...measure({ description, target, values })) < 1e-6
        );
      });

      assert.ok(
        found.length >= own.length * 0.95,
        `${found.length} of ${own.length}`
      );
    });
  });
});
