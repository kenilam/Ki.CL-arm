import { build } from './build';
import { coalesce } from './coalesce';
import { floor } from './floor';
import { place } from './place';
import { relink } from './relink';
import { remove } from './remove';
import { structure } from './structure';
import type { Inbound, Session } from './types';

type Messages = { [K in Inbound['type']]: Extract<Inbound, { type: K }> };

type Handlers = {
  [K in keyof Messages]: (session: Session, data: Messages[K]) => void;
};

const HANDLERS: Handlers = {
  floor: (session, data) => {
    return floor(session, data.floor, data.link);
  },
  build: (session, data) => {
    return build(session, data.cells, data.lines, data.link);
  },
  link: (session, data) => {
    return relink(session, data.link);
  },
  structure,
  load: ({ hub }, data) => {
    return hub?.load(data.hex);
  },
  block: coalesce,
  place,
  plan: ({ hub }, data) => {
    return hub?.plan(data.id, data);
  },
  remove,
  configure: ({ hub }, data) => {
    return hub?.configure(data.arm, data.capacity);
  },
  ride: ({ hub }, data) => {
    return hub?.ride(data.line, data.riders);
  },
  scene: ({ feeds }, data) => {
    return feeds.get(data.arm)?.(data.boxes);
  },
};

/** What the console sent, done to the hub. */
const receive = <K extends keyof Messages>(
  session: Session,
  data: Messages[K] & { type: K }
) => {
  return HANDLERS[data.type](session, data);
};

export { receive };
