import { flush } from './flush';
import { start } from './start';
import type { Kept } from './types';

/**
 * Takes a floor that dropped on the runner over on this device (D202,
 * D207): a hub thread here loads the newest copy with the newest frames,
 * then what the runner hadn't heard by that copy, then what waited. A move
 * back under way ends here, so its `save` isn't sent again.
 */
const takeover = (kept: Kept) => {
  const { copy, frames } = kept;

  if (!copy) {
    return;
  }

  kept.thread?.stop();

  const thread = start(kept);

  thread.post({
    type: 'load',
    floor: copy.floor,
    frames: [...frames.values()],
  });
  kept.resend
    .splice(0)
    .filter(({ type }) => {
      return type !== 'save';
    })
    .forEach((message) => {
      thread.post(message);
    });
  kept.copy = null;
  kept.frames.clear();
  flush(kept);
};

export { takeover };
