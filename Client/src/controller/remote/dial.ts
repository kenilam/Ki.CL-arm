import { link } from './link';
import { open } from './open';
import { resolve } from './resolve';
import { shut } from './shut';
import type { Dialled } from './types';

/**
 * One socket to a bridge with arms behind it, and a `Link` on it for each
 * arm. Every frame is one protobuf message; the arm's id in it tells the
 * links apart. While the socket is down, commands queue and only the last
 * scene per arm is kept, and all of it goes out once it is up again.
 * `reopened` is called on every open after the first: the arms on the far
 * end may have restarted meanwhile, and the hub should greet them again.
 */
const dial = (address: string, reopened: () => void = () => {}) => {
  const wire: Dialled = {
    url: resolve(address),
    address,
    reopened,
    opened: false,
    handlers: new Map(),
    commands: [],
    scenes: new Map(),
    socket: null,
    retry: null,
    closed: false,
  };

  open(wire);

  return {
    url: wire.url,
    link: (arm: string) => {
      return link(wire, arm);
    },
    close: () => {
      return shut(wire);
    },
  };
};

type Wire = ReturnType<typeof dial>;

export { dial };
export type { Wire };
