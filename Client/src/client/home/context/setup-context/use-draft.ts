import { useCallback, useEffect, useRef, useState } from 'react';

import * as stored from './stored';

// How often the newest draft is written, in milliseconds: often enough to lose little, rarely enough to spare the battery.
const EVERY = 2000;

// The visitor's one draft: as it began, and the newest state noted since, written every few seconds and when the page is hidden.
const useDraft = () => {
  const [initial] = useState(() => {
    return stored.read('draft');
  });

  // What an older page stored is dropped once read.
  useEffect(() => {
    if (!initial.stale) {
      return;
    }

    stored.remove('draft');
  }, [initial.stale]);
  const [draft, setDraft] = useState(initial.value);
  const newest = useRef<stored.Draft | null>(null);
  // The draft as it stands now, written or not.
  const latest = useCallback(() => {
    return newest.current ?? stored.read('draft').value;
  }, []);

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
    draft,
    stale: initial.stale,
    note: (next: stored.Draft) => {
      newest.current = next;
    },
    latest,
    begin: (next: stored.Draft) => {
      newest.current = null;
      stored.write('draft', next);
      setDraft(next);
    },
    drop: () => {
      newest.current = null;
      stored.remove('draft');
      setDraft(null);
    },
  };
};

export { useDraft };
