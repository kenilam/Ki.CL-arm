import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { database } from 'arm/shared/slots/fixture.js';

import { reserve } from './reserve.js';
import { watch } from './watch.js';

database();

describe('watch', () => {
  it('sends the free slots as they change, to every subscriber', async () => {
    const subscribe = watch({ slots: 2, every: 20 });
    const first = subscribe();
    const second = subscribe();

    // A subscriber listens from its first pull, so both pull before the first read.
    assert.deepEqual(await Promise.all([first.next(), second.next()]), [
      { value: 2, done: false },
      { value: 2, done: false },
    ]);

    await reserve({ userGUID: 'a', slots: 2 });

    assert.deepEqual(await Promise.all([first.next(), second.next()]), [
      { value: 1, done: false },
      { value: 1, done: false },
    ]);

    // Reading on after the last subscriber left would keep the test running.
    await first.return?.();
    await second.return?.();
  });
});
