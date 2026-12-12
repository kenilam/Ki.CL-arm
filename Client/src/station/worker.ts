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

/** The worker's side of a message: `postMessage` here takes no target origin. */
const scope = self as unknown as {
  onmessage:
    | ((
        event: MessageEvent<Inbound | ({ type: 'boot'; saved?: Saved } & Spec)>
      ) => void)
    | null;
  postMessage: (message: Reply) => void;
};

// The handler is set at once and waits for MuJoCo, so nothing sent while it loads is dropped.
const loaded = physics.load();

let thread: Thread | null = null;

/**
 * One arm's station and its controller with the arm's world, in a worker of
 * their own (D173). Every tick is answered: the hub waits for every arm's
 * answer before its next. A save is answered too (D190).
 */
scope.onmessage = ({ data }) => {
  loaded.then(() => {
    if (data.type === 'boot') {
      thread = boot(data);

      return;
    }

    const reply = thread ? serve(thread, data) : undefined;

    if (reply) {
      scope.postMessage(reply);
    }
  });
};
