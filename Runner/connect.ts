import { Worker } from 'node:worker_threads';

import * as handle from 'arm/station/handle';
import type { Message } from 'arm/station/run';
import type { Reply, Spec } from 'arm/station/serve';

/** Each arm's station thread on this floor, by its arm, for the machine's report. */
export const threads = new Map<string, Worker>();

/** The station for `spec` on a thread of its own, as the hub sees it, as the browser's `connect` makes it in a worker (D197). */
export function connect({
  saved,
  ...spec
}: Spec & { saved?: handle.Saved }): handle.Station {
  // Read in the build, where the station's thread sits beside the hub's.
  const thread = new Worker(new URL('./station.js', import.meta.url));
  const { station, reply } = handle.create({
    spec,
    saved,
    post: (message) => {
      thread.postMessage(message);
    },
    close: () => {
      threads.delete(spec.id);
      void thread.terminate();
    },
  });

  // The thread posts only to answer a tick or a save.
  thread.on('message', (data: Reply) => {
    reply(data);
  });
  thread.postMessage({
    type: 'boot',
    ...spec,
    saved: saved?.thread,
  } satisfies Message);
  threads.set(spec.id, thread);

  return station;
}
