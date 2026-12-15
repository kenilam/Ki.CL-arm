// FNV-1a, so a pallet's slot gives its pile the same seed every time.
const seed = (id: string) => {
  return [...id].reduce((hash, character) => {
    return Math.imul(hash ^ character.charCodeAt(0), 16777619) >>> 0;
  }, 2166136261);
};

export { seed };
