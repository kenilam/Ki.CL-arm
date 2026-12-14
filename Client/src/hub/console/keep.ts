import type { Frame, Outbound } from 'arm/hub/worker';

import type { Kept } from './types';

type Frames = { [K in Frame['type']]: Extract<Frame, { type: K }> };

/** What each frame is the newest of: an arm's telemetry, a line's riders, the loose cases or the walkers; null for an event that isn't telemetry. */
const KEYS: { [K in keyof Frames]: (frame: Frames[K]) => string | null } = {
  event: ({ arm, event }) => {
    return event.type === 'telemetry' ? `telemetry ${arm}` : null;
  },
  riders: ({ line }) => {
    return `riders ${line}`;
  },
  loose: () => {
    return 'loose';
  },
  walkers: () => {
    return 'walkers';
  },
};

const framed = (message: Outbound): message is Frame => {
  return message.type in KEYS;
};

const key = <K extends keyof Frames>(frame: Frames[K] & { type: K }) => {
  return KEYS[frame.type](frame);
};

/**
 * The runner's batch without its copies: the newest copy is kept, and what
 * the runner had heard by then is no longer sent again after a drop
 * (D202). The newest frame of what moves is kept too, for a takeover to
 * start from (D207).
 */
const keep = (kept: Kept, batch: Outbound[]) => {
  batch.forEach((message) => {
    if (framed(message)) {
      const newest = key(message);

      if (newest) {
        kept.frames.set(newest, message);
      }

      return;
    }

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
