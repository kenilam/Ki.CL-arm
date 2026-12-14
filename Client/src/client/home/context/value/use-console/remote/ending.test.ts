import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { ending } from './ending';

const local = { on: 'local', closed: null } as const;
const starting = { on: 'starting', closed: null } as const;
const moving = { on: 'moving', closed: null } as const;
const remote = { on: 'remote', closed: null } as const;

describe('ending', () => {
  test('says nothing while the floor moves, or once it is back at the page’s word', () => {
    assert.equal(
      ending({ was: local, now: starting, away: false }),
      null,
      'starting'
    );
    assert.equal(
      ending({ was: moving, now: remote, away: false }),
      null,
      'running there'
    );
    assert.equal(
      ending({
        was: starting,
        now: { on: 'local', closed: 1000 },
        away: false,
      }),
      null,
      'turned off while starting'
    );
    assert.equal(
      ending({ was: moving, now: { on: 'local', closed: 1000 }, away: false }),
      null,
      'moved back'
    );
  });

  test('names what the runner or the console closed with', () => {
    assert.equal(
      ending({
        was: starting,
        now: { on: 'local', closed: 4001 },
        away: false,
      }),
      'unreachable',
      'lease refused'
    );
    assert.equal(
      ending({
        was: starting,
        now: { on: 'local', closed: 4002 },
        away: false,
      }),
      'version',
      'another build'
    );
    assert.equal(
      ending({ was: moving, now: { on: 'local', closed: 1009 }, away: false }),
      'large',
      'save too large'
    );
    assert.equal(
      ending({ was: remote, now: { on: 'local', closed: 4003 }, away: false }),
      'lost',
      'lease lost'
    );
  });

  test('takes any other code as a drop once the floor ran there, and unreachable before', () => {
    assert.equal(
      ending({ was: remote, now: { on: 'local', closed: 1006 }, away: false }),
      'dropped',
      'drop while remote'
    );
    assert.equal(
      ending({
        was: starting,
        now: { on: 'local', closed: 1006 },
        away: false,
      }),
      'unreachable',
      'drop while starting'
    );
    assert.equal(
      ending({ was: moving, now: { on: 'local', closed: 1011 }, away: false }),
      'unreachable',
      'handover failed'
    );
  });

  test('takes a runner that stopped as no end, wherever the floor was (D240)', () => {
    assert.equal(
      ending({ was: remote, now: { on: 'local', closed: 1001 }, away: false }),
      null,
      'stopped while remote'
    );
    assert.equal(
      ending({
        was: starting,
        now: { on: 'local', closed: 1001 },
        away: false,
      }),
      null,
      'stopped while starting'
    );
  });

  test('takes a drop while the floor was away as the hidden move, and no other end (D214, D221)', () => {
    assert.equal(
      ending({ was: remote, now: { on: 'local', closed: 1006 }, away: true }),
      null,
      'drop while away'
    );
    assert.equal(
      ending({ was: remote, now: { on: 'local', closed: 4003 }, away: true }),
      'lost',
      'lease lost while away'
    );
    assert.equal(
      ending({ was: starting, now: { on: 'local', closed: 1006 }, away: true }),
      'unreachable',
      'drop while starting away'
    );
  });
});
