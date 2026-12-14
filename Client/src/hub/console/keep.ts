import type { Outbound } from 'arm/hub/worker';

import type { Kept } from './types';

/** The runner's batch without its copies: the newest is kept, and what the runner had heard by then is no longer sent again after a drop (D202). */
const keep = (kept: Kept, batch: Outbound[]) => {
  batch.forEach((message) => {
    if (message.type !== 'copy') {
      return;
    }

    if (kept.copy && message.heard < kept.copy.heard) {
      return;
    }

    kept.copy = { floor: message.floor, heard: message.heard };
    kept.resend.splice(0, kept.resend.length - (kept.sent - message.heard));
  });

  return batch.filter(({ type }) => {
    return type !== 'copy';
  });
};

export { keep };
