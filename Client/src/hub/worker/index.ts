import { flush } from './flush';
import { learning } from './learning';
import { meter } from './meter';
import type { Inbound, Outbound, Session } from './types';

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<Inbound>) => void) | null;
  postMessage: (message: Outbound[]) => void;
};

const session: Session = {
  post: (message) => {
    return scope.postMessage(message);
  },
  hub: null,
  last: 0,
  owed: 0,
  ticking: false,
  shown: '',
  laid: 0,
  edit: 0,
  answered: 0,
  loop: null,
  rode: new Map(),
  loose: '',
  walked: '',
  playing: true,
  blocks: null,
  drawn: null,
  list: 0,
  inbox: [],
  meter: meter({ since: 0 }),
  learning: learning(),
};

scope.onmessage = ({ data }) => {
  session.inbox.push(data);
  flush(session);
};

export type { Inbound, Outbound };
