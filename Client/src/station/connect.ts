import * as handle from './handle';
import type { Answer, Spec } from './serve';

/** The station for `spec` in a worker of its own, with its arm's controller and world beside it (D173), as the hub sees it. */
const connect = (spec: Spec): handle.Station => {
  const worker = new Worker(new URL('./worker.ts', import.meta.url), {
    type: 'module',
  });
  const { station, answer } = handle.create({
    spec,
    post: (message) => {
      worker.postMessage(message);
    },
    close: () => {
      worker.terminate();
    },
  });

  // The worker posts only to answer a tick.
  worker.onmessage = ({ data }: MessageEvent<Answer>) => {
    answer(data);
  };
  worker.postMessage({ type: 'boot', ...spec });

  return station;
};

export { connect };
