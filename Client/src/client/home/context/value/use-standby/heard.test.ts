import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import type { Machine, Outbound } from 'arm/hub';
import { SHED } from 'arm/hub/worker/constants';

import { heard, none } from './heard';

const hex = { q: 0, r: 0 };
const note = (
  arm: string,
  key: 'standby' | 'resumed' | 'belt_stopped'
): Outbound => {
  return {
    type: 'event',
    hex,
    arm,
    event: { type: 'note', key, level: 'info' },
  } as Outbound;
};
const stats = (cpu: number | null): Outbound => {
  const machine: Machine | undefined =
    cpu === null
      ? undefined
      : { cpu, cores: 8, hub: 0.1, arms: [], memory: 0, limit: 1 };

  return { type: 'stats', machine } as Outbound;
};

describe('heard', () => {
  test('keeps the arms whose standby is open, from the hub’s notes (D222)', () => {
    const kept = [
      note('a', 'standby'),
      note('b', 'standby'),
      note('c', 'belt_stopped'),
      note('a', 'resumed'),
    ].reduce(heard, none());

    assert.deepEqual([...kept.standing], ['b']);
  });

  test('keeps our machine over the seconds the cap drops on, and nothing from a floor here (D213)', () => {
    const kept = [0.5, 0.6, 0.7, 0.8, null].map(stats).reduce(heard, none());

    assert.deepEqual(
      kept.machines.map(({ cpu }) => {
        return cpu;
      }),
      [0.5, 0.6, 0.7, 0.8].slice(-SHED)
    );
  });

  test('starts again with a new floor', () => {
    const kept = [
      stats(0.9),
      note('a', 'standby'),
      { type: 'built' } as const,
    ].reduce(heard, none());

    assert.deepEqual(kept, none());
  });
});
