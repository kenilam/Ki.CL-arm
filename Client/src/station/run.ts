import * as physics from 'arm/physics';

import {
  boot,
  serve,
  type Inbound,
  type Reply,
  type Saved,
  type Spec,
  type Thread,
} from './serve';

/** What a station's thread is sent: its boot, then the hub's messages. */
type Message = Inbound | ({ type: 'boot'; saved?: Saved } & Spec);

/**
 * One arm's station and its controller with the arm's world, on a thread of
 * their own on any platform (D173, D197): the browser's worker and the
 * runner's thread each pass how they answer, and hand each message to what
 * this returns. Every tick is answered, since the hub waits for every arm's
 * answer before its next, and a save is answered too (D190), as is the boot
 * once the worlds are built (D208).
 */
const run = ({ post }: { post: (reply: Reply) => void }) => {
  // MuJoCo loads at once and each message waits for it, so nothing sent while it loads is dropped.
  const loaded = physics.load();
  const kept: { thread: Thread | null } = { thread: null };

  return (message: Message) => {
    loaded.then(() => {
      if (message.type === 'boot') {
        kept.thread = boot(message);
        post({ type: 'built' });

        return;
      }

      const reply = kept.thread ? serve(kept.thread, message) : undefined;

      if (reply) {
        post(reply);
      }
    });
  };
};

export { run };
export type { Message };
