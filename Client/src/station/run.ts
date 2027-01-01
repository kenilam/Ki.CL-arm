import * as physics from 'arm/physics';
import type { Network } from 'arm/policy';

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
 * runner's thread each pass how they answer and where policies are read
 * from, and hand each message to what
 * this returns. Every tick is answered, since the hub waits for every arm's
 * answer before its next, and a save is answered too (D190), as is the boot
 * once the worlds are built (D208).
 */
const run = ({
  post,
  load,
}: {
  post: (reply: Reply) => void;
  /** Reads a training run's policy by its name, from wherever the platform keeps them (D370). */
  load: (name: string) => Promise<Network>;
}) => {
  const kept: { thread: Thread | null } = { thread: null };
  // MuJoCo loads at once, and each message waits for it and the one before, so nothing sent while it or a policy loads is dropped.
  let done: Promise<unknown> = physics.load();

  const receive = async (message: Message) => {
    if (message.type === 'boot') {
      const network = message.policy ? await load(message.policy) : null;

      kept.thread = boot({ ...message, network });
      post({ type: 'built' });

      return;
    }

    const reply = kept.thread ? serve(kept.thread, message) : undefined;

    if (reply) {
      post(reply);
    }
  };

  return (message: Message) => {
    done = done.then(() => {
      return receive(message);
    });
  };
};

export { run };
export type { Message };
