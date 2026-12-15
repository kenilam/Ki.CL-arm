import type { Vector } from 'arm/trial/home/workspace/context/box';

const CATALOG: { size: Vector; mass: number }[] = [
  { size: [0.4, 0.3, 0.3], mass: 9 },
  { size: [0.3, 0.25, 0.2], mass: 5 },
  { size: [0.5, 0.25, 0.33], mass: 11 },
  { size: [0.6, 0.3, 0.4], mass: 15 },
  { size: [0.35, 0.2, 0.25], mass: 4 },
];

const GAP = 0.01;

/** Cases may overhang the pallet's edge by this much in total, as in practice. */
const OVERHANG = 0.04;

export { CATALOG, GAP, OVERHANG };
