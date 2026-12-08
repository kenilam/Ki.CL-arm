import { build } from './build';
import { coalesce } from './coalesce';
import { floor } from './floor';
import { move } from './move';
import { place } from './place';
import { redraw } from './redraw';
import { relink } from './relink';
import { relocate } from './relocate';
import { remove } from './remove';
import { structure } from './structure';
import type { Inbound, Session } from './types';

/** What the console sent, done to the hub. */
const receive = (session: Session, data: Inbound) => {
  const { hub } = session;

  switch (data.type) {
    case 'floor':
      return floor(session, data.floor, data.link);
    case 'build':
      return build(session, data.cells, data.lines, data.link);
    case 'link':
      return relink(session, data.link);
    case 'structure':
      return structure(session, data);
    case 'redraw':
      return redraw(session, data);
    case 'relocate':
      return relocate(session, data);
    case 'load':
      return hub?.load(data.hex);
    case 'block':
      return coalesce(session, data);
    case 'place':
      return place(session, data);
    case 'move':
      return move(session, data);
    case 'plan':
      return hub?.plan(data.id, data);
    case 'buffer':
      return hub?.buffer(data.arm, data.queue);
    case 'remove':
      return remove(session, data);
    case 'ride':
      return hub?.ride(data.line, data.riders);
    case 'scene':
      return session.feeds.get(data.arm)?.(data.boxes);
  }
};

export { receive };
