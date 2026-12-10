import type { Answer, Inbound, Spec } from './serve';
import type { Station } from './station';

/** The worker's side of a message: `postMessage` here takes no target origin. */
const scope = self as unknown as {
  onmessage:
    ((event: MessageEvent<Inbound | ({ type: 'boot' } & Spec)>) => void) | null;
  postMessage: (message: Answer) => void;
};

// Imported once the handler is set: the controller loads MuJoCo with a top-level await, and a module worker drops the messages that come before its own top level has run.
const loaded = import('./serve');

let station: Station | null = null;

/**
 * One arm's station and its controller with the arm's world, in a worker of
 * their own (D173). Every tick is answered: the hub waits for every arm's
 * answer before its next.
 */
scope.onmessage = ({ data }) => {
  loaded.then(({ boot, serve }) => {
    if (data.type === 'boot') {
      station = boot(data);

      return;
    }

    const answer = station ? serve(station, data) : undefined;

    if (answer) {
      scope.postMessage(answer);
    }
  });
};
