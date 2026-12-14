import type { Side } from './types';

/** Where the floor runs, as a store the page reads with `useSyncExternalStore` (D203). */
const create = () => {
  const listeners = new Set<() => void>();
  const kept: { side: Side } = { side: { on: 'local', closed: null } };

  return {
    get: () => {
      return kept.side;
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
    set: (next: Partial<Side>) => {
      kept.side = { ...kept.side, ...next };
      listeners.forEach((listener) => {
        return listener();
      });
    },
  };
};

export { create };
