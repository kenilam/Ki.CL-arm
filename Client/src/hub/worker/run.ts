import { flush } from './flush';
import { create } from './session';
import type { Inbound } from './types';

/**
 * The hub's thread on any platform (D197): the browser's worker and the
 * runner's thread each pass how they post to the console and start a
 * station, the runner's that its floor sends copies (D205), and hand each
 * message the console sends to what this returns, counted as it comes.
 */
const run = (given: Parameters<typeof create>[0]) => {
  const kept = create(given);

  return (message: Inbound) => {
    kept.heard += 1;
    kept.inbox.push(message);
    flush(kept);
  };
};

export { run };
