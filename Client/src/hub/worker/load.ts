import * as link from 'arm/hub/link';
import { create } from 'arm/hub/hub';

import { flush } from './flush';
import { start } from './start';
import { takeover } from './takeover';
import type { Inbound, Saved, Session } from './types';

/**
 * Goes on from a floor `save` gave, here or on another machine (D190), or
 * takes a dropped one over from its copy and the newest frames (D207). It
 * isn't a new floor, so the page keeps its log and view and is told the
 * floor again; what the console sent that the old side hadn't done is done
 * first.
 */
const load = (
  session: Session,
  { floor, frames }: Extract<Inbound, { type: 'load' }>
) => {
  session.moving = true;
  link.gunzip(floor).then((raw) => {
    const unpacked = link.unpack(raw) as Saved;
    const saved = frames ? takeover({ saved: unpacked, frames }) : unpacked;
    const hub = create({ saved: saved.hub, connect: session.connect });

    session.edit = saved.edit;
    session.list = saved.list;
    start(session, hub);
    session.blocks = saved.blocks;
    session.inbox.unshift(...saved.inbox);
    session.playing = hub.playing();
    session.post([
      { type: 'playing', on: session.playing },
      { type: 'layouts', edit: session.edit, ...hub.layouts() },
    ]);
    session.moving = false;
    flush(session);
  });
};

export { load };
