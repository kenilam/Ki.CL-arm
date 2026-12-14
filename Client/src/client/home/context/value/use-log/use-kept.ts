import { useEffect } from 'react';

import { EVERY, PAST } from './constants';
import * as stored from './stored';
import type { Run } from './types';
import type { useStore } from './use-store';

// The past runs this browser kept come back once, newest first, and the playing run is written every two seconds and when the page is hidden (D143).
const useKept = ({
  log,
  set,
}: Pick<ReturnType<typeof useStore>, 'log' | 'set'>) => {
  useEffect(() => {
    let saved: Run | null = null;
    const save = () => {
      const { live } = log.read();

      if (!live?.lines.length || live === saved) {
        return;
      }

      saved = live;
      void stored.write(live);
    };
    const hidden = () => {
      return document.visibilityState === 'hidden' ? save() : null;
    };
    const timer = setInterval(save, EVERY);

    void stored.read().then(({ runs, stale }) => {
      const { live, past } = log.read();
      const all = [...past, ...runs]
        .filter((one, index, list) => {
          return (
            one.id !== live?.id &&
            list.findIndex(({ id }) => {
              return id === one.id;
            }) === index
          );
        })
        .sort((a, b) => {
          return b.at - a.at;
        });

      void stored.remove([
        ...stale,
        ...all.slice(PAST).map(({ id }) => {
          return id;
        }),
      ]);
      set({ live, past: all.slice(0, PAST) });
    });
    document.addEventListener('visibilitychange', hidden);

    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', hidden);
      save();
    };
  }, [log, set]);
};

export { useKept };
