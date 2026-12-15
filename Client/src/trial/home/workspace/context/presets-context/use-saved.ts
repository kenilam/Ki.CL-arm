import { useState } from 'react';

// Spec
import type { Preset } from 'arm/trial/home/spec';

const KEY = 'kicl--views--experiments--factory-arm--presets';

const read = (): Preset[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') ?? [];
  } catch {
    return [];
  }
};

const useSaved = () => {
  const [stored, setStored] = useState(read);
  const saved = stored.map((preset) => {
    return {
      ...preset,
      saved: true,
    };
  });

  const write = (presets: Preset[]) => {
    localStorage.setItem(KEY, JSON.stringify(presets));
    setStored(presets);
  };

  return {
    discard: (id: string) => {
      write(
        saved.filter((preset) => {
          return preset.id !== id;
        })
      );
    },
    save: (preset: Preset) => {
      write([...saved, preset]);
    },
    saved,
  };
};

export { useSaved };
