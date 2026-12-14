import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { CombinedGraphQLErrors } from '@apollo/client';

import { refused } from './refused';

const refusal = (reason: string) => {
  return new CombinedGraphQLErrors({
    errors: [{ message: reason, extensions: { reason } }],
  });
};

describe('refused', () => {
  test('keeps the subgraph’s reason as it is', () => {
    assert.equal(refused({ error: refusal('busy') }), 'busy', 'busy');
    assert.equal(refused({ error: refusal('full') }), 'full', 'full');
  });

  test('takes anything else as unreachable', () => {
    assert.equal(
      refused({ error: refusal('UNAUTHENTICATED') }),
      'unreachable',
      'another refusal'
    );
    assert.equal(
      refused({ error: new TypeError('Failed to fetch') }),
      'unreachable',
      'no answer'
    );
  });
});
