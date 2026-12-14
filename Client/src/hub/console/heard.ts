import * as link from 'arm/hub/link';
import type { Outbound } from 'arm/hub/worker';

/** Each batch the runner sends on `socket`, one a frame, handed to `heard`. */
const heard = (socket: WebSocket, given: (batch: Outbound[]) => void) => {
  socket.binaryType = 'arraybuffer';
  socket.onmessage = ({ data }: MessageEvent<ArrayBuffer>) => {
    given(link.unpack(new Uint8Array(data)) as Outbound[]);
  };
};

export { heard };
