import { flush } from './flush';
import { create } from './session';
import type { Inbound, Session } from './types';

/**
 * The hub's thread on any platform (D197): the browser's worker and the
 * runner's thread each pass how they post to the console and start a
 * station, and hand each message the console sends to what this returns.
 */
const run = (given: Pick<Session, 'post' | 'connect'>) => {
  const kept = create(given);

  return (message: Inbound) => {
    kept.inbox.push(message);
    flush(kept);
  };
};

export { run };
