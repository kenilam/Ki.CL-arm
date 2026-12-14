import * as link from 'arm/hub/link';

import { flush } from './flush';
import { heard } from './heard';
import { keep } from './keep';
import { start } from './start';
import { takeover } from './takeover';
import type { Kept } from './types';

/** The close code WebSocket gives a message too big to take, kept as why a save that large stayed here (D200). */
const TOO_BIG = 1009;

/**
 * Hands the save to the runner and closes this thread (D198). Once the
 * runner's floor tells the page anything, it runs there and what waited is
 * sent on. A socket closed before then loads the save into a new thread
 * here; a save past the largest message stays here and the floor runs on.
 * The save is the first copy, heard with the `load` (D206). A drop once
 * the floor runs there takes it over here (D202).
 */
const handover = (kept: Kept, floor: Uint8Array<ArrayBuffer>) => {
  const socket = kept.socket!;

  if (floor.byteLength > link.LARGEST) {
    socket.onclose = null;
    socket.close();
    kept.socket = null;
    kept.side.set({ on: 'local', closed: TOO_BIG });
    flush(kept);

    return;
  }

  kept.thread?.stop();
  kept.thread = null;
  socket.onclose = ({ code }) => {
    kept.socket = null;
    start(kept).post({ type: 'load', floor });
    kept.side.set({ on: 'local', closed: code });
    flush(kept);
  };
  heard(socket, (batch) => {
    kept.side.set({ on: 'remote' });
    socket.onclose = ({ code }) => {
      kept.socket = null;
      kept.side.set({ on: 'local', closed: code });
      takeover(kept);
    };
    heard(socket, (next) => {
      kept.tell(keep(kept, next));
    });
    flush(kept);
    kept.tell(keep(kept, batch));
  });
  socket.send(link.pack({ type: 'load', floor }));
  kept.sent = 1;
  kept.copy = { floor, heard: 1 };
  kept.resend = [];
  kept.frames.clear();
};

export { handover };
