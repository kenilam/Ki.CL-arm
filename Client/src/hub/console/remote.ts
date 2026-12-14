import { flush } from './flush';
import { heard } from './heard';
import type { Kept } from './types';

/**
 * Moves the floor to the runner, make before break (D198): the floor runs
 * here until the runner says it's ready, then this thread saves it and the
 * save is handed over. A socket closed before then leaves the floor here
 * with the code, never paused.
 */
const remote = (kept: Kept, { id }: { id: string }) => {
  if (kept.side.get().on !== 'local' || !kept.thread) {
    return;
  }

  const socket = kept.platform.open(id);

  kept.socket = socket;
  kept.side.set({ on: 'starting' });
  socket.onclose = ({ code }) => {
    kept.socket = null;
    kept.side.set({ on: 'local', closed: code });
    flush(kept);
  };
  heard(socket, (batch) => {
    if (batch[0]?.type !== 'ready') {
      return;
    }

    kept.side.set({ on: 'moving' });
    kept.thread?.post({ type: 'save' });
  });
};

export { remote };
