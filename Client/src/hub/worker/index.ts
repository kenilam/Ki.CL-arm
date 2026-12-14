import { connect } from 'arm/station';

import { run } from './run';
import type { Frame, Inbound, Machine, Outbound, Saved } from './types';

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<Inbound>) => void) | null;
  postMessage: (message: Outbound[]) => void;
};

const receive = run({
  post: (message) => {
    return scope.postMessage(message);
  },
  connect,
});

scope.onmessage = ({ data }) => {
  receive(data);
};

export type { Frame, Inbound, Machine, Outbound, Saved };
