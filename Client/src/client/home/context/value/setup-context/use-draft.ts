import { useCallback, useEffect, useRef, useState } from 'react';

import type { Target } from 'arm/hub';

import type { Preset } from './presets';
import * as stored from './stored';

type Draft = { origin: string; preset: Preset; targets?: Target[] };

// How often the newest draft is written, in milliseconds: often enough to lose little, rarely enough to spare the battery.
const EVERY = 2000;

const useDraft = () => {
  const [initial] = useState(() => {
    return stored.read<Draft>('draft');
  });
  const [value, setValue] = useState(initial.value);
  const noted = useRef<Draft | null>(null);
  const latest = useCallback(() => {
    return noted.current ?? stored.read<Draft>('draft').value;
  }, []);

  useEffect(() => {
    if (!initial.stale) {
      return;
    }

    stored.remove('draft');
  }, [initial.stale]);

  useEffect(() => {
    const flush = () => {
      if (!noted.current) {
        return;
      }

      stored.write('draft', noted.current);
      noted.current = null;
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
    note: (next: Draft) => {
      noted.current = next;
    },
    begin: (next: Draft) => {
      noted.current = null;
      stored.write('draft', next);
      setValue(next);
    },
    drop: () => {
      noted.current = null;
      stored.remove('draft');
      setValue(null);
    },
  };
};

export { useDraft };
export type { Draft };
