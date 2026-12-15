import { useEffect, useState } from 'react';

import type { Preset } from 'arm/presets';

import * as stored from './stored';

// `origin` is the preset it was made from.
type Saved = Preset & { name: string; origin: string };

const useSaved = () => {
  const [initial] = useState(() => {
    return stored.read<Saved[]>('saved');
  });
  const [presets, setPresets] = useState(initial.value ?? []);
  const change = (next: Saved[]) => {
    stored.write('saved', next);
    setPresets(next);
  };

  useEffect(() => {
    if (!initial.stale) {
      return;
    }

    stored.remove('saved');
  }, [initial.stale]);

  return {
    presets,
    stale: initial.stale,
    keep: (preset: Saved) => {
      change([...presets, preset]);
    },
    discard: ({ id }: Pick<Saved, 'id'>) => {
      change(
        presets.filter((one) => {
          return one.id !== id;
        })
      );
    },
  };
};

export { useSaved };
export type { Saved };
