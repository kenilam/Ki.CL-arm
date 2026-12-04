import { useCallback, useEffect, useRef, useState } from 'react';

import * as stored from './stored';

// How often the newest draft is written, in milliseconds: often enough to lose little, rarely enough to spare the battery.
const EVERY = 2000;

// The visitor's one draft as it began, whether what was stored came from an older page, and the newest state noted since, written every few seconds and when the page is hidden.
const useDraft = () => {
  const [initial] = useState(() => {
    return stored.read('draft');
  });
  const [value, setValue] = useState(initial.value);
  const newest = useRef<stored.Draft | null>(null);
  const latest = useCallback(() => {
    return newest.current ?? stored.read('draft').value;
  }, []);

  useEffect(() => {
    if (!initial.stale) {
      return;
    }

    stored.remove('draft');
  }, [initial.stale]);

  useEffect(() => {
    const flush = () => {
      if (!newest.current) {
        return;
      }

      stored.write('draft', newest.current);
      newest.current = null;
    };
    const hidden = () => {
      return document.visibilityState === 'hidden' ? flush() : null;
    };
    const timer = setInterval(flush, EVERY);

    document.addEventListener('visibilitychange', hidden);

    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', hidden);
      flush();
    };
  }, []);

  return {
    value,
    stale: initial.stale,
    latest,
    note: (next: stored.Draft) => {
      newest.current = next;
    },
    begin: (next: stored.Draft) => {
      newest.current = null;
      stored.write('draft', next);
      setValue(next);
    },
    drop: () => {
      newest.current = null;
      stored.remove('draft');
      setValue(null);
    },
  };
};

export { useDraft };
