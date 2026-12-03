import type { Dialled } from './types';

/** Closes the wire for good: no more redialling, and nobody listens. */
const shut = (wire: Dialled) => {
  wire.closed = true;
  wire.handlers.clear();

  if (wire.retry) {
    clearTimeout(wire.retry);
  }

  wire.socket?.close();
};

export { shut };
