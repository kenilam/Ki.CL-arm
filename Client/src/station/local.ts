import * as handle from './handle';
import { boot, serve, type Spec } from './serve';

/**
 * The station for `spec` on this thread, as the hub sees it: the handle a
 * worker gives, every message cloned as `postMessage` clones it, and each
 * tick answered before it returns, made again from `saved` when there is
 * one (D190), its worlds built before it returns (D208). For tests.
 */
const local = ({
  saved,
  ...spec
}: Spec & { saved?: handle.Saved }): handle.Station => {
  const thread = boot(structuredClone({ ...spec, saved: saved?.thread }));
  const { station, reply } = handle.create({
    spec,
    saved: structuredClone(saved),
    post: (message) => {
      const answered = serve(thread, structuredClone(message));

      if (answered) {
        reply(structuredClone(answered));
      }
    },
    close: () => {
      thread.station.close();
    },
  });

  reply({ type: 'built' });

  return station;
};

export { local };
