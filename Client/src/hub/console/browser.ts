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

// Built, every module sits in client/assets/, two levels below the unit's root; Vite would
// resolve a literal here at build time. On its own dev server the unit is the site's root.
const RELATIVE = '../../link/';
const LINK = import.meta.env.DEV
  ? '/link/'
  : new URL(RELATIVE, import.meta.url).href;

/** The floor's socket under the unit's own address, which forwards it to the runner with the client key, carrying the page's build (D195, D232). */
const open: Platform['open'] = (id) => {
  return new WebSocket(
    new URL(
      `${LINK}${encodeURIComponent(id)}?build=${import.meta.env.BUILD}`,
      location.href
    )
  );
};

export { open, start };
