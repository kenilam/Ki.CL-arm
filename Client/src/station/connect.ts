import * as handle from './handle';
import type { Reply, Spec } from './serve';

/** The station for `spec` in a worker of its own, with its arm's controller and world beside it (D173), as the hub sees it; made again from `saved` when there is one (D190). */
const connect = ({
  saved,
  ...spec
}: Spec & { saved?: handle.Saved }): handle.Station => {
  const worker = new Worker(new URL('./worker.ts', import.meta.url), {
    type: 'module',
  });
  const { station, reply } = handle.create({
    spec,
    saved,
    post: (message) => {
      worker.postMessage(message);
    },
    close: () => {
      worker.terminate();
    },
  });

  // The worker posts only to answer a tick or a save.
  worker.onmessage = ({ data }: MessageEvent<Reply>) => {
    reply(data);
  };
  worker.postMessage({ type: 'boot', ...spec, saved: saved?.thread });

  return station;
};

export { connect };
