import type { Dialled } from './types';

/** Sends whatever waits, once the socket is open. */
const flush = (wire: Dialled) => {
  if (wire.socket?.readyState !== WebSocket.OPEN) {
    return;
  }

  // Copied: the socket wants a view on a plain ArrayBuffer, and the encoder's type doesn't promise one.
  wire.commands.splice(0).forEach((bytes) => {
    return wire.socket?.send(new Uint8Array(bytes));
  });
  wire.scenes.forEach((bytes) => {
    return wire.socket?.send(new Uint8Array(bytes));
  });
  wire.scenes.clear();
};

export { flush };
