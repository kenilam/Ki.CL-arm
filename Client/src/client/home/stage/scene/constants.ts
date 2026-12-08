import { INRADIUS } from 'arm/grid/hex';
import { PALLET } from 'arm/grid/layout';

// How far the pointer may travel, in pixels, and still count as a click rather than turning the view.
const DRAG = 4;

// How far from a spot the pointer can be and still land there (D117): half a pallet from a slot, half a cell from a belt's first cell. An arm goes to the free cell nearest wherever it's let go.
const WITHIN = {
  arm: Infinity,
  pallet: Math.max(PALLET.size[0], PALLET.size[2]) / 2,
  belt: INRADIUS,
};

// How long a refused move's outline takes to fade from red, in milliseconds: the design system's slow transition, as a refused control's flash (D116).
const FLASH = 720;

export { DRAG, FLASH, WITHIN };
