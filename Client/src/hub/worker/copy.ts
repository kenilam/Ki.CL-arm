import type { Hub } from 'arm/hub/hub';
import * as link from 'arm/hub/link';

import { flush } from './flush';
import type { Saved, Session } from './types';

/**
 * The floor as data without its worlds, for the page to take the floor
 * over from if the socket drops (D202, D204), with how many messages the
 * hub has heard. Ticks and the console's messages wait only until every
 * station has answered; the copy is packed then and gzipped after.
 */
const copy = (session: Session, hub: Hub) => {
  session.moving = true;
  hub.save({
    worlds: false,
    saved: (floor) => {
      const saved: Saved = {
        hub: floor,
        edit: session.edit,
        list: session.list,
        inbox: session.inbox,
        blocks: session.blocks,
      };
      const packed = link.pack(saved);
      const { heard } = session;

      session.moving = false;
      flush(session);
      link.gzip(packed).then((zipped) => {
        session.post([{ type: 'copy', floor: zipped, heard }]);
      });
    },
  });
};

export { copy };
