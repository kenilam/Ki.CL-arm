import type { Target } from 'arm/hub';

import { pallet } from './pallet';

// No case has left it: its plan never changed, no arm holds it, and it's still the pile its slot builds for that many, which a pile restored from a draft after cases left isn't.
const untouched = ({ at, cases, claimed, leaving, to, version }: Target) => {
  return (
    !claimed &&
    !leaving &&
    !version &&
    JSON.stringify(pallet({ at, to, count: cases.length }).cases) ===
      JSON.stringify(cases)
  );
};

export { untouched };
