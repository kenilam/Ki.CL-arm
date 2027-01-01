import type { Network } from 'arm/policy';

import * as handle from './handle';
import { boot, serve, type Spec } from './serve';

/**
 * The station for `spec` on this thread, as the hub sees it, with the thread
 * it runs on, for what reads the arm's controller beside the station, as the
 * training's sampler does (D283). Every message is cloned as `postMessage`
 * clones it, and each tick answered before it returns, made again from
 * `saved` when there is one (D190), its worlds built before it returns
 * (D208).
 */
const threaded = ({
  saved,
  network,
  ...spec
}: Spec & { saved?: handle.Saved; network?: Network | null }) => {
  const thread = boot({
    ...structuredClone({ ...spec, saved: saved?.thread }),
    network,
  });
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

  return { station, thread };
};

/** The station for `spec` on this thread, as the hub sees it. For tests. */
const local = (given: Parameters<typeof threaded>[0]): handle.Station => {
  return threaded(given).station;
};

export { local, threaded };
