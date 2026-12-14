import { run, type Message } from './run';
import type { Reply } from './serve';

/** The worker's side of a message: `postMessage` here takes no target origin. */
const scope = self as unknown as {
  onmessage: ((event: MessageEvent<Message>) => void) | null;
  postMessage: (message: Reply) => void;
};

// The handler is set at once, so nothing sent before MuJoCo loads is dropped.
const receive = run({
  post: (reply) => {
    scope.postMessage(reply);
  },
});

scope.onmessage = ({ data }) => {
  receive(data);
};
