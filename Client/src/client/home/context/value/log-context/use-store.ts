import { useState } from 'react';

import { PAST } from './constants';
import { kept } from './kept';
import * as stored from './stored';
import type { From, Line, Run } from './types';

type Runs = { live: Run | null; past: Run[] };

// Only the log reads it, so the log subscribes instead of every part rendering on each line. Each new floor starts a run (D138), and the runs before it are kept as past runs, newest first (D143).
const useStore = () => {
  const [store] = useState(() => {
    const listeners = new Set<() => void>();
    let runs: Runs = { live: null, past: [] };
    let written = 0;
    const set = (next: Runs) => {
      runs = next;
      listeners.forEach((listener) => {
        listener();
      });
    };

    return {
      set,
      log: {
        read: () => {
          return runs;
        },
        subscribe: (listener: () => void) => {
          listeners.add(listener);

          return () => {
            listeners.delete(listener);
          };
        },
      },
      // The run that ends is written whole, and the oldest past the limit are removed.
      begin: (from: From) => {
        const ended = runs.live?.lines.length ? [runs.live] : [];
        const all = [...ended, ...runs.past];

        ended.forEach((one) => {
          void stored.write(one);
        });
        void stored.remove(
          all.slice(PAST).map(({ id }) => {
            return id;
          })
        );
        set({
          live: { id: crypto.randomUUID(), at: Date.now(), from, lines: [] },
          past: all.slice(0, PAST),
        });
      },
      write: (line: Omit<Line, 'id'>) => {
        written += 1;
        set({
          past: runs.past,
          live: runs.live && {
            ...runs.live,
            lines: kept([{ ...line, id: written }, ...runs.live.lines]),
          },
        });
      },
    };
  });

  return store;
};

export { useStore };
