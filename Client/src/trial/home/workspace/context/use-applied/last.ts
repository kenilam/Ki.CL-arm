import type { Setup } from 'arm/trial/home/spec';

const KEY = 'kicl--views--experiments--factory-arm--last';

type Last = { setup: Setup; active: string | null; edited: boolean };

const last = {
  read: (): Last | null => {
    try {
      const kept = JSON.parse(localStorage.getItem(KEY) ?? 'null');

      return kept?.setup ? kept : null;
    } catch {
      return null;
    }
  },
  write: (value: Last) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(value));
    } catch {
      // Full or blocked: the page opens on the first preset instead.
    }
  },
};

export { last };
