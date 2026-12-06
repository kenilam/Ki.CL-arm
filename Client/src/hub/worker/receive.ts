import { build } from './build';
import { coalesce } from './coalesce';
import { floor } from './floor';
import { relink } from './relink';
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
      return structure(session, data.cells, data.lines);
    case 'load':
      return hub?.load(data.hex);
    case 'block':
      return coalesce(session, data);
    case 'place':
      return hub?.place(data.target);
    case 'plan':
      return hub?.plan(data.id, data);
    case 'remove':
      return hub?.remove(data.id);
    case 'configure':
      return hub?.configure(data.arm, data.capacity);
    case 'ride':
      return hub?.ride(data.line, data.riders);
    case 'scene':
      return session.feeds.get(data.arm)?.(data.boxes);
  }
};

export { receive };
