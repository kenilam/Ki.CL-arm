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
  redraw,
  relocate,
  hold: ({ hub }, data) => {
    return hub?.hold(data.on);
  },
  load: ({ hub }, data) => {
    return hub?.load(data.hex);
  },
  block: coalesce,
  place,
  move,
  plan: ({ hub }, data) => {
    return hub?.plan(data.id, data);
  },
  buffer: ({ hub }, data) => {
    return hub?.buffer(data.arm, data.queue);
  },
  remove,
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
