import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { GROW, TRIAL } from './constants';
import { learn } from './learn';
import { learning } from './learning';

/** A floor of `arms` arms in units of `size`, which waits every unit past the cap, as the hub does. */
const floor = (arms: number, size: number) => {
  const state = { cap: Infinity };
  const running = () => {
    return Math.min(arms, Math.max(size, Math.floor(state.cap / size) * size));
  };

  return {
    state,
    hub: {
      cap: (to: number) => {
        state.cap = to;
      },
      capacity: () => {
        return { running: running(), next: running() < arms ? size : null };
      },
    },
  };
};

/** `seconds` reports at `load`, while the floor plays. */
const seconds = (
  given: Parameters<typeof learn>[0],
  load: number,
  count: number
) => {
  Array.from({ length: count }).forEach(() => {
    learn({ ...given, stats: { pace: 1, load } });
  });
};

describe('the cap, learned from the load (D187)', () => {
  test('three seconds over 90% drop the cap in one step to the arms running scaled to 80%', () => {
    const { state, hub } = floor(12, 1);
    const given = { learning: learning(), hub, stats: { pace: 1, load: 3 } };

    seconds(given, 3, 2);
    assert.equal(state.cap, Infinity, 'two seconds change nothing');
    seconds(given, 3, 1);
    assert.equal(state.cap, 3, '12 arms at 300% run 3');
  });

  test('a second under 90% starts the count again', () => {
    const { state, hub } = floor(12, 1);
    const given = { learning: learning(), hub, stats: { pace: 1, load: 1 } };

    seconds(given, 1, 2);
    seconds(given, 0.7, 1);
    seconds(given, 1, 2);
    assert.equal(state.cap, Infinity);
  });

  test('five seconds under 60% with a unit waiting grow the cap by that unit', () => {
    const { state, hub } = floor(6, 2);
    const given = { learning: learning(), hub, stats: { pace: 1, load: 1 } };

    seconds(given, 2, 3);
    assert.equal(state.cap, 2, '6 arms at 200% run 2');
    seconds(given, 0.3, GROW - 1);
    assert.equal(state.cap, 2);
    seconds(given, 0.3, 1);
    assert.equal(state.cap, 4, 'the next unit of 2 runs');
  });

  test('with no unit waiting the cap stays as it is', () => {
    const { state, hub } = floor(2, 1);
    const given = { learning: learning(), hub, stats: { pace: 1, load: 0.1 } };

    seconds(given, 0.1, 20);
    assert.equal(state.cap, Infinity);
  });

  test('a grown unit that has to wait again doubles the wait before the next try, and a grow that holds puts it back', () => {
    const { state, hub } = floor(6, 1);
    const given = { learning: learning(), hub, stats: { pace: 1, load: 1 } };

    seconds(given, 2, 3);
    assert.equal(state.cap, 2);
    seconds(given, 0.3, GROW);
    assert.equal(state.cap, 3, 'grown');
    seconds(given, 2, 3);
    assert.equal(state.cap, 1, 'dropped within its trial');
    seconds(given, 0.3, GROW * 2 - 1);
    assert.equal(state.cap, 1, 'the wait has doubled');
    seconds(given, 0.3, 1);
    assert.equal(state.cap, 2, 'grown after twice the wait');
    seconds(given, 0.7, TRIAL);
    assert.equal(given.learning.wait, GROW, 'held through its trial');
  });

  test('a paused floor measures nothing', () => {
    const { state, hub } = floor(12, 1);
    const given = { learning: learning(), hub, stats: { pace: 1, load: 3 } };

    seconds(given, 3, 2);
    learn({ ...given, stats: { pace: null, load: 0 } });
    seconds(given, 3, 2);
    assert.equal(state.cap, Infinity, 'the pause broke the count');
  });
});
