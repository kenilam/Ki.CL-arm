import { build } from './build';
import { coalesce } from './coalesce';
import { floor } from './floor';
import { load } from './load';
import { move } from './move';
import { place } from './place';
import { redraw } from './redraw';
import { relocate } from './relocate';
import { remove } from './remove';
import { save } from './save';
import { structure } from './structure';
import type { Inbound, Session } from './types';

type Messages = { [K in Inbound['type']]: Extract<Inbound, { type: K }> };

type Handlers = {
  [K in keyof Messages]: (session: Session, data: Messages[K]) => void;
};

const HANDLERS: Handlers = {
  floor: (session, data) => {
    return floor(session, data.floor);
  },
  build: (session, data) => {
    return build(session, data.cells, data.lines);
  },
  structure,
  redraw,
  relocate,
  hold: ({ hub }, data) => {
    return hub?.hold(data.on);
  },
  play: ({ hub }, data) => {
    return hub?.play(data.on);
  },
  view: ({ hub }, data) => {
    return hub?.view(data.at);
  },
  save,
  load,
  block: coalesce,
  drag: ({ hub }, data) => {
    return hub?.drag(data.id);
  },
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
};

/** What the console sent, done to the hub. */
const receive = <K extends keyof Messages>(
  session: Session,
  data: Messages[K] & { type: K }
) => {
  return HANDLERS[data.type](session, data);
};

export { receive };
