import { decodeReport } from 'arm/protocol/wire';

import { RETRY } from './constants';
import { flush } from './flush';
import type { Dialled } from './types';

/** Opens the socket, and opens it again a moment after it drops, until the wire is closed. */
const open = (wire: Dialled) => {
  const socket = new WebSocket(wire.url);

  wire.socket = socket;
  socket.binaryType = 'arraybuffer';
  socket.onopen = () => {
    flush(wire);

    if (wire.opened) {
      wire.reopened();
    }

    wire.opened = true;
  };
  socket.onmessage = ({ data }: MessageEvent<ArrayBuffer>) => {
    try {
      const report = decodeReport(new Uint8Array(data));

      wire.handlers.get(report.arm)?.forEach((handler) => {
        return handler(report);
      });
    } catch (error) {
      console.warn(`Dropped a frame from ${wire.url}`, error);
    }
  };
  socket.onerror = () => {
    return wire.socket?.close();
  };
  socket.onclose = () => {
    wire.socket = null;

    if (!wire.closed) {
      wire.retry = setTimeout(() => {
        return open(wire);
      }, RETRY);
    }
  };
};

export { open };
