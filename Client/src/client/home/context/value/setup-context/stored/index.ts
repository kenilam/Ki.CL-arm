const KEYS = { draft: 'kicl--arm--draft', saved: 'kicl--arm--saved' };

// Raised whenever the floor's shape changes, so what an older page stored is dropped rather than read wrong.
const VERSION = 1;

// Reading never removes: strict mode reads twice, and the second read would miss what the first removed.
const read = <Value>(
  key: keyof typeof KEYS
): { value: Value | null; stale: boolean } => {
  const stored = localStorage.getItem(KEYS[key]);

  if (!stored) {
    return { value: null, stale: false };
  }

  try {
    const { version, value } = JSON.parse(stored);

    return version === VERSION
      ? { value, stale: false }
      : { value: null, stale: true };
  } catch {
    return { value: null, stale: true };
  }
};

const write = (key: keyof typeof KEYS, value: unknown) => {
  localStorage.setItem(KEYS[key], JSON.stringify({ version: VERSION, value }));
};

const remove = (key: keyof typeof KEYS) => {
  localStorage.removeItem(KEYS[key]);
};

export { read, remove, write };
