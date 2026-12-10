import type { Link, Report } from 'arm/protocol';

import { send } from './send';
import type { Dialled } from './types';

/** A link on the wire for `arm`: what it sends goes out on the socket, and only its reports come back to it. */
const link = (wire: Dialled, arm: string): Link => {
  const own = new Set<(report: Report) => void>();

  wire.handlers.set(arm, own);

  return {
    arm,
    where: wire.address,
    send: (message) => {
      return send(wire, message);
    },
    // A bridge arm runs on its own clock, so the hub's never waits for it.
    tick: () => {
      return Promise.resolve();
    },
    // A bridge arm has no world here, and its scene comes back with remote mode.
    solids: () => {},
    listen: (handler) => {
      own.add(handler);

      return () => {
        return own.delete(handler);
      };
    },
    // Only this arm's ear comes off the wire: the socket stays up for the next link, so putting the
    // arms back on the bridge costs nothing. The hub closes the wire itself when it is done with it.
    close: () => {
      own.clear();
      wire.handlers.delete(arm);
    },
  };
};

export { link };
