import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import description from 'arm/model/arm/description.json';
import type { Description } from 'arm/model/description';
import { pad } from 'arm/model/description/forward';
import { sample } from 'arm/model/description/sample';
import { forward } from 'arm/model/kinematics';

const model = description as Description;

describe('the arm model', () => {
  it("puts the pad where the controller's closed-form kinematics do", () => {
    sample(model, 500).forEach(([yaw, shoulder, elbow, wrist, roll]) => {
      const generic = pad(model, [yaw, shoulder, elbow, wrist, roll]);
      const closed = forward({ yaw, shoulder, elbow, wrist, roll, grip: 0 });

      (['x', 'y', 'z'] as const).forEach((axis) => {
        assert.ok(
          Math.abs(generic[axis] - closed[axis]) < 1e-9,
          `${axis} differs at ${[yaw, shoulder, elbow, wrist, roll].join(', ')}`
        );
      });
    });
  });
});
