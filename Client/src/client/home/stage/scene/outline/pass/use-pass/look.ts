import { THREE } from 'arm/three';

import { FLASH } from 'arm/client/home/stage/scene/constants';

import type { useSceneContext } from 'arm/client/home/stage/scene/context';

// The outline's colours, kept as written: the overlay draws straight onto the canvas, past the renderer's colour conversion. A refused move flashes red, as a stopped arm's light (D121).
const colour = (hex: string) => {
  return new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);
};

const SELECTED = { colour: colour('#4ac290'), opacity: 1 };
const FLASHED = { colour: colour('#ce6565'), opacity: 1 };
const GONE = { colour: FLASHED.colour, opacity: 0 };

type Scene = ReturnType<typeof useSceneContext>;

// How the outline of `id` is drawn now: green while it's selected, and red when its move was refused, easing back to green, or out when it isn't selected.
const look = ({
  flashed,
  id,
  now,
  selected,
}: Pick<Scene, 'flashed' | 'selected'> & { id: string; now: number }) => {
  if (flashed?.id !== id) {
    return SELECTED;
  }

  const done = Math.min((now - flashed.since) / FLASH, 1);
  const eased = 1 - (1 - done) ** 2;
  const to = selected === id ? SELECTED : GONE;

  return {
    colour: new THREE.Color().lerpColors(FLASHED.colour, to.colour, eased),
    opacity: FLASHED.opacity + (to.opacity - FLASHED.opacity) * eased,
  };
};

export { look, SELECTED };
