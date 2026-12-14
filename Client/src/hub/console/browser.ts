import type { Outbound } from 'arm/hub/worker';

import type { Platform } from './types';

/** The hub's thread in a worker of the page's. */
const start: Platform['start'] = (heard) => {
  // Vite bundles a worker only from a relative URL.
  const worker = new Worker(new URL('../worker/index.ts', import.meta.url), {
    type: 'module',
  });

  worker.onmessage = ({ data }: MessageEvent<Outbound[]>) => {
    heard(data);
  };

  return {
    post: (message) => {
      worker.postMessage(message);
    },
    stop: () => {
      worker.terminate();
    },
  };
};

/** The floor's socket at the page's own origin, which forwards it to the runner with the client key, carrying the page's build (D195). */
const open: Platform['open'] = (id) => {
  return new WebSocket(
    new URL(
      `/link/${encodeURIComponent(id)}?build=${import.meta.env.BUILD}`,
      location.href
    )
  );
};

export { open, start };
