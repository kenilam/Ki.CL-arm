import type { Target } from 'arm/hub';

import type {
  Preset,
  Saved,
} from 'arm/client/home/context/setup-context/presets';

const KEYS = { draft: 'kicl--arm--draft', presets: 'kicl--arm--presets' };

// Raised whenever the floor's shape changes, so what an older page stored is dropped rather than read wrong.
const VERSION = 1;

type Draft = {
  origin: string;
  preset: Preset;
  pallets?: Target[];
};

type Stored = { draft: Draft; presets: Saved[] };

// Reading never removes: strict mode reads twice, and the second read would miss what the first removed.
const read = <Key extends keyof Stored>(
  key: Key
): { value: Stored[Key] | null; stale: boolean } => {
  const stored = localStorage.getItem(KEYS[key]);

  if (!stored) {
    return { value: null, stale: false };
  }

  try {
    const { version, value } = JSON.parse(stored);

    if (version === VERSION) {
      return { value, stale: false };
    }
  } catch {
    // Unreadable, so as stale as an older version.
  }

  return { value: null, stale: true };
};

const write = <Key extends keyof Stored>(key: Key, value: Stored[Key]) => {
  localStorage.setItem(KEYS[key], JSON.stringify({ version: VERSION, value }));
};

const remove = (key: keyof Stored) => {
  localStorage.removeItem(KEYS[key]);
};

export { read, remove, write };
export type { Draft };
