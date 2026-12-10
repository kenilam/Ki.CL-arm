import * as physics from 'arm/physics';

import { boot, serve, type Answer, type Inbound, type Spec } from './serve';
import type { Station } from './station';

/** The worker's side of a message: `postMessage` here takes no target origin. */
const scope = self as unknown as {
  onmessage:
    ((event: MessageEvent<Inbound | ({ type: 'boot' } & Spec)>) => void) | null;
  postMessage: (message: Answer) => void;
};

// The handler is set at once and waits for MuJoCo, so nothing sent while it loads is dropped.
const loaded = physics.load();

let station: Station | null = null;

/**
 * One arm's station and its controller with the arm's world, in a worker of
 * their own (D173). Every tick is answered: the hub waits for every arm's
 * answer before its next.
 */
scope.onmessage = ({ data }) => {
  loaded.then(() => {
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
