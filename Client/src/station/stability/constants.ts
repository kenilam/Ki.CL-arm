/** How far a case may stand past a pallet's edge, in metres. */
const OVERHANG = 0.02;

/** Share of a case's base that must rest on what is under it. */
const SUPPORT = 0.75;

/** Tallest a load may stand above the boards, in metres. */
const LIMIT = 1;

/** Tallest a block may stand for how narrow it is. */
const SLENDER = 2.5;

/** Sides closer than this stand as one block. */
const TOUCH = 0.02;

export { LIMIT, OVERHANG, SLENDER, SUPPORT, TOUCH };
