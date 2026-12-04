import { useEffect, useState } from 'react';

import type { Saved } from './presets';
import * as stored from './stored';

// The visitor's own presets, kept in this browser, and whether what was stored came from an older page.
const useSaved = () => {
  const [initial] = useState(() => {
    return stored.read('presets');
  });
  const [presets, setPresets] = useState(initial.value ?? []);
  const change = (next: Saved[]) => {
    stored.write('presets', next);
    setPresets(next);
  };

  useEffect(() => {
    if (!initial.stale) {
      return;
    }

    stored.remove('presets');
  }, [initial.stale]);

  return {
    presets,
    stale: initial.stale,
    keep: (preset: Saved) => {
      change([...presets, preset]);
    },
    discard: (id: string) => {
      change(
        presets.filter((one) => {
          return one.id !== id;
        })
      );
    },
  };
};

export { useSaved };
