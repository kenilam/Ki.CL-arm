import type { Hub } from 'arm/hub/hub';

import type { Outbound, Session } from './types';

/** The walkers, whenever any has moved or changed what it does since the page was told (D188). */
const walkers = (session: Session, hub: Hub, out: Outbound[]) => {
  const all = hub.walkers();
  const walked = JSON.stringify(all);

  if (walked === session.walked) {
    return;
  }

  session.walked = walked;
  out.push({ type: 'walkers', walkers: all });
};

export { walkers };
