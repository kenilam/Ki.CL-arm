import type { Point } from 'arm/protocol';
import type { Thread } from 'arm/station/serve';

/** What `thread`'s arm held on the tick before, and where the centre of the case it last took hold of stood as the pad took it (D296, D376). */
const grips = (thread: Thread) => {
  let held: string | null = null;
  let picked: Point | null = null;

  return (holding: string | null) => {
    const was = held;

    if (was === null && holding !== null) {
      picked = thread.link.read(holding).goal?.at ?? null;
    }

    held = holding;

    return { held: was, picked };
  };
};

export { grips };
