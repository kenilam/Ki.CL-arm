import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import type { Machine } from 'arm/hub';

import { reason } from './reason';

const machine = ({
  cpu,
  arms = [],
}: {
  cpu: number;
  arms?: Machine['arms'];
}): Machine => {
  return { cpu, cores: 8, hub: 0.2, arms, memory: 0, limit: 1 };
};

const units = [[{ arm: 'a' }, { arm: 'b' }], [{ arm: 'c' }], [{ arm: 'd' }]];

describe('reason', () => {
  test('counts the units standing by when every core was busy over the reports (D213)', () => {
    assert.deepEqual(
      reason({
        machines: [
          machine({ cpu: 0.95 }),
          machine({ cpu: 0.9 }),
          machine({ cpu: 0.88 }),
        ],
        standing: new Set(['b', 'c']),
        units,
      }),
      { kind: 'cores', count: 2 }
    );
  });

  test('names the arm whose thread was busiest over the reports while cores were free (D213)', () => {
    assert.deepEqual(
      reason({
        machines: [
          machine({
            cpu: 1,
            arms: [
              { arm: 'a', busy: 0.9 },
              { arm: 'c', busy: 0.5 },
            ],
          }),
          machine({
            cpu: 0.8,
            arms: [
              { arm: 'a', busy: 0.2 },
              { arm: 'c', busy: 0.7 },
            ],
          }),
          machine({
            cpu: 0.8,
            arms: [
              { arm: 'a', busy: 0.2 },
              { arm: 'c', busy: 0.7 },
            ],
          }),
        ],
        standing: new Set(['d']),
        units,
      }),
      { kind: 'slow', arm: 'c' }
    );
  });

  test('says nothing with no report from our machines', () => {
    assert.equal(
      reason({ machines: [], standing: new Set(['a']), units }),
      null
    );
  });
});
