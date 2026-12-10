import * as handle from './handle';
import { boot, serve, type Spec } from './serve';

/**
 * The station for `spec` on this thread, as the hub sees it: the handle a
 * worker gives, every message cloned as `postMessage` clones it, and each
 * tick answered before it returns. For tests.
 */
const local = (spec: Spec): handle.Station => {
  const arm = boot(structuredClone(spec));
  const { station, answer } = handle.create({
    spec,
    post: (message) => {
      const answered = serve(arm, structuredClone(message));

      if (answered) {
        answer(structuredClone(answered));
      }
    },
    close: () => {
      arm.close();
    },
  });

  return station;
};

export { local };
