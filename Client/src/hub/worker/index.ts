import { receive } from './receive';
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
  wire: null,
  last: 0,
  owed: 0,
  ticking: false,
  shown: '',
  laid: 0,
  edit: 0,
  answered: 0,
  loop: null,
  rode: new Map(),
  blocks: null,
  drawn: null,
  list: 0,
};

scope.onmessage = ({ data }) => {
  return receive(session, data);
};

export type { Inbound, Outbound };
