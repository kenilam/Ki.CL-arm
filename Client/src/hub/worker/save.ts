import * as link from 'arm/hub/link';

import { flush } from './flush';
import type { Saved, Session } from './types';

/** The floor as data, taken between ticks and gzipped (D198, D201); the floor and what the console sends wait until it's posted. */
const save = (session: Session) => {
  const { hub } = session;

  if (!hub) {
    return;
  }

  session.moving = true;
  hub.save({
    worlds: true,
    saved: (floor) => {
      const saved: Saved = {
        hub: floor,
        edit: session.edit,
        list: session.list,
        inbox: session.inbox,
        blocks: session.blocks,
      };

      link.gzip(link.pack(saved)).then((zipped) => {
        session.post([{ type: 'saved', floor: zipped }]);
        session.moving = false;
        flush(session);
      });
    },
  });
};

export { save };
