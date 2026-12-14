import { handover } from './handover';
import type { Kept, Thread } from './types';

/** A hub thread of the page's own, which tells the page what the floor does, or hands its save to the runner once a move is under way (D198). */
const start = (kept: Kept) => {
  const thread: Thread = kept.platform.start((batch) => {
    if (kept.thread !== thread) {
      return;
    }

    const saved = batch.find((message) => {
      return message.type === 'saved';
    });

    if (saved?.type === 'saved' && kept.socket) {
      handover(kept, saved.floor);

      return;
    }

    kept.tell(batch);
  });

  kept.thread = thread;

  return thread;
};

export { start };
