import { useEffect, useState } from 'react';

import type { Preset } from './presets';
import * as stored from './stored';

// The visitor's own presets, kept in this browser.
const useSaved = () => {
  const [initial] = useState(() => {
    return stored.read('presets');
  });

  // What an older page stored is dropped once read.
  useEffect(() => {
    if (!initial.stale) {
      return;
    }

    stored.remove('presets');
  }, [initial.stale]);
  const [saved, setSaved] = useState(initial.value ?? []);
  const change = (next: Preset[]) => {
    stored.write('presets', next);
    setSaved(next);
  };

  return {
    saved,
    stale: initial.stale,
    keep: (preset: Preset) => {
      change([...saved, preset]);
    },
    discard: (id: string) => {
      change(
        saved.filter((one) => {
          return one.id !== id;
        })
      );
    },
  };
};

export { useSaved };
