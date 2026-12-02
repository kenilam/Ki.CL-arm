import type { Hub } from 'arm/hub/hub';

import type { Outbound, Session } from './types';

/** What rides each line, for every line whose riders or running changed since the page was told. */
const rides = (session: Session, hub: Hub, out: Outbound[]) => {
  hub.riders.forEach((riders, line) => {
    const running = session.hub?.running.get(line) ?? false;
    const moving =
      riders
        .map(({ at, id }) => {
          return `${id}@${at.toFixed(3)}`;
        })
        .join() + (running ? '>' : '|');

    if (moving !== session.rode.get(line)) {
      session.rode.set(line, moving);
      out.push({ type: 'riders', line, riders, running });
    }
  });
};

export { rides };
