import { dial, resolve } from 'arm/controller/remote';

import { greet } from './greet';
import type { Session } from './types';

/**
 * The wire to the bridge at `address`, dialled once and kept: a socket over a tunnel takes seconds to come up,
 * and the switch has to be instant however often it is pressed. Only a different address hangs up the old one.
 */
const wireTo = (session: Session, address: string) => {
  if (session.wire?.url !== resolve(address)) {
    session.wire?.close();
    session.wire = dial(address, () => {
      return greet(session);
    });
  }

  return session.wire;
};

export { wireTo };
