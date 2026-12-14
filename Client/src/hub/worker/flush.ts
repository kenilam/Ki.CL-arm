import { receive } from './receive';
import type { Session } from './types';

/**
 * Does what the console sent, in order, between ticks. What a message asks
 * of the stations is read from their pictures, so the next waits for the
 * tick after any message that changed a station, which answers with the
 * change taken.
 */
const flush = (session: Session) => {
  while (
    !session.ticking &&
    !session.moving &&
    session.inbox.length &&
    [...(session.hub?.stations.values() ?? [])].every(({ answered }) => {
      return answered;
    })
  ) {
    receive(session, session.inbox.shift()!);
  }
};

export { flush };
