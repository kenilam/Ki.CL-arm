// What the stations tab adds to the floor: an arm with no pallet, a pallet with a few cases, or a belt with the arm that takes its cases off.
const KINDS = ['arm', 'pallet', 'belt'] as const;

type Kind = (typeof KINDS)[number];

// A new pallet holds one case; its card changes the count.
const CASES = 1;

// Each kind drags as a type of its own: a drag shows only its types until it's dropped, and the floor outlines where a pallet or a belt would land as it passes (D117).
const DROP_TYPES: Record<Kind, string> = {
  arm: 'application/x-kicl-arm-arm',
  pallet: 'application/x-kicl-arm-pallet',
  belt: 'application/x-kicl-arm-belt',
};

export { CASES, DROP_TYPES, KINDS, type Kind };
