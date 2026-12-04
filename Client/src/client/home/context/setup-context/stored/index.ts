import type { Case } from 'arm/station/spec';

import type {
  Preset,
  Saved,
} from 'arm/client/home/context/setup-context/presets';

const KEYS = { draft: 'kicl--arm--draft', presets: 'kicl--arm--presets' };

// Raised whenever the floor's shape changes, so what an older page stored is dropped rather than read wrong.
const VERSION = 1;

// The floor the visitor changed and hasn't saved: the preset it came from, the floor as it stands, and the cases left on each pallet, or full piles before any are counted.
type Draft = {
  origin: string | null;
  preset: Preset;
  cases?: Record<string, Case[]>;
};

type Stored = { draft: Draft; presets: Saved[] };

// What this browser keeps under `key`, or nothing; what an older page stored, or what can't be read, is reported as stale, for the caller to remove.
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
