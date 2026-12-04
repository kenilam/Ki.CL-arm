import type { Case } from 'arm/station/spec';

import type { Preset } from 'arm/client/home/context/setup-context/presets';

const KEY = 'kicl--arm--draft';

// Raised whenever the draft's shape changes, so a draft an older page wrote is dropped rather than read wrong.
const VERSION = 1;

// The floor the visitor changed and hasn't saved: the preset it came from, the floor as it stands, and the cases left on each pallet, or full piles before any are counted.
type Draft = {
  origin: string | null;
  preset: Preset;
  cases?: Record<string, Case[]>;
};

// The draft in this browser, or none; one an older page wrote, or one that can't be read, is removed and reported as stale.
const read = (): { draft: Draft | null; stale: boolean } => {
  const stored = localStorage.getItem(KEY);

  if (!stored) {
    return { draft: null, stale: false };
  }

  try {
    const { version, ...draft } = JSON.parse(stored);

    if (version === VERSION) {
      return { draft: draft as Draft, stale: false };
    }
  } catch {
    // Unreadable, so as stale as an old version.
  }

  localStorage.removeItem(KEY);

  return { draft: null, stale: true };
};

const write = (draft: Draft) => {
  localStorage.setItem(KEY, JSON.stringify({ version: VERSION, ...draft }));
};

export { read, write };
export type { Draft };
