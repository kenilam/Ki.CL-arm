import * as link from 'arm/hub/link';

import type { Kept } from './types';

/** What the console held, sent where the floor runs now; held on while a move is under way or nothing runs. */
const flush = (kept: Kept) => {
  const { on } = kept.side.get();
  const { socket, thread } = kept;

  if (on === 'moving') {
    return;
  }

  if (on === 'remote' && socket) {
    kept.waiting.splice(0).forEach((message) => {
      socket.send(link.pack(message));
    });

    return;
  }

  if (!thread) {
    return;
  }

  kept.waiting.splice(0).forEach((message) => {
    thread.post(message);
  });
};

export { flush };
