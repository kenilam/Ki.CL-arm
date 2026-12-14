import { flush } from './flush';
import { heard } from './heard';
import { keep } from './keep';
import { send } from './send';
import { start } from './start';
import type { Kept } from './types';

/** The close code for a socket the page ends itself (D203). */
const ASKED = 1000;

/**
 * Moves the floor back to the page, make before break (D198): a thread
 * starts here at once, the runner saves the floor, and the save loads here
 * as the socket closes. While the runner is still starting, the socket is
 * closed and the floor never left.
 */
const local = (kept: Kept) => {
  const socket = kept.socket;
  const { on } = kept.side.get();

  if (!socket || (on !== 'starting' && on !== 'remote')) {
    return;
  }

  if (on === 'starting') {
    socket.onclose = null;
    socket.close(ASKED);
    kept.socket = null;
    kept.side.set({ on: 'local', closed: ASKED });

    return;
  }

  kept.side.set({ on: 'moving' });
  start(kept);
  heard(socket, (batch) => {
    const saved = batch.find((message) => {
      return message.type === 'saved';
    });

    if (saved?.type !== 'saved') {
      kept.tell(keep(kept, batch));

      return;
    }

    socket.onclose = null;
    socket.close(ASKED);
    kept.socket = null;
    kept.thread?.post({ type: 'load', floor: saved.floor });
    kept.side.set({ on: 'local', closed: ASKED });
    flush(kept);
  });
  send(kept, { type: 'save' });
};

export { local };
