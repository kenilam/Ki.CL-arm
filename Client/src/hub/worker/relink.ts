import { connect } from 'arm/controller/link';

import type { Session } from './types';
import { wireTo } from './wire-to';

/** Moves the arms of a running floor onto the bridge at `link`, or back. Off the bridge, the wire stays up and its arms stay held, so the next press is instant. */
const relink = (session: Session, link?: string) => {
  const bridge = link ? wireTo(session, link) : null;

  session.hub?.stations.forEach(({ id }) => {
    const found = bridge ? bridge.link(id) : connect(id);

    session.feeds.set(id, found.feed);
    session.hub?.relink(id, found);
  });
};

export { relink };
