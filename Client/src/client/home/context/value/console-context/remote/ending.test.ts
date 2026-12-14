import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { ending } from './ending';

const local = { on: 'local', closed: null } as const;
const starting = { on: 'starting', closed: null } as const;
const moving = { on: 'moving', closed: null } as const;
const remote = { on: 'remote', closed: null } as const;

describe('ending', () => {
  test('says nothing while the floor moves, or once it is back at the page’s word', () => {
    assert.equal(ending({ was: local, now: starting }), null, 'starting');
    assert.equal(ending({ was: moving, now: remote }), null, 'running there');
    assert.equal(
      ending({ was: starting, now: { on: 'local', closed: 1000 } }),
      null,
      'turned off while starting'
    );
    assert.equal(
      ending({ was: moving, now: { on: 'local', closed: 1000 } }),
      null,
      'moved back'
    );
  });

  test('names what the runner or the console closed with', () => {
    assert.equal(
      ending({ was: starting, now: { on: 'local', closed: 4001 } }),
      'unreachable',
      'lease refused'
    );
    assert.equal(
      ending({ was: starting, now: { on: 'local', closed: 4002 } }),
      'version',
      'another build'
    );
    assert.equal(
      ending({ was: moving, now: { on: 'local', closed: 1009 } }),
      'large',
      'save too large'
    );
    assert.equal(
      ending({ was: remote, now: { on: 'local', closed: 4003 } }),
      'lost',
      'lease lost'
    );
  });

  test('takes any other code as a drop once the floor ran there, and unreachable before', () => {
    assert.equal(
      ending({ was: remote, now: { on: 'local', closed: 1006 } }),
      'dropped',
      'drop while remote'
    );
    assert.equal(
      ending({ was: starting, now: { on: 'local', closed: 1006 } }),
      'unreachable',
      'drop while starting'
    );
    assert.equal(
      ending({ was: moving, now: { on: 'local', closed: 1011 } }),
      'unreachable',
      'handover failed'
    );
  });
});
