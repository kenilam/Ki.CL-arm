import { useEffect, useMemo, useState } from 'react';

import { type Arms, belts, loading, slots } from 'arm/edits';
import { index } from 'arm/grid/hex';
import type { consoles } from 'arm/hub';

import { answered } from './answered';
import { UNANSWERED } from './constants';

// A spot moves no arm already on the floor, so what the arms carry can't change where one goes (D166).
const UNMOVED: Arms = new Map();

// The floor the hub last answered, where a pallet or a belt can be added on it, and why a kind can't be when there's nowhere (D117).
const useSpots = (hub: consoles.Console) => {
  const [floor, setFloor] = useState(UNANSWERED);
  const { lines, obstacles, stations, structure, targets } = floor;

  useEffect(() => {
    return hub.listen((message) => {
      setFloor((previous) => {
        return answered({ floor: previous, message });
      });
    });
  }, [hub]);

  const belt = useMemo(() => {
    return belts({
      arms: UNMOVED,
      lines,
      obstacles,
      stations,
      structure,
      targets,
    });
  }, [lines, obstacles, stations, structure, targets]);
  const pallet = useMemo(() => {
    return slots({
      arms: UNMOVED,
      lines,
      obstacles,
      stations,
      structure,
      targets,
    });
  }, [lines, obstacles, stations, structure, targets]);
  const armed = stations.some(({ hex }) => {
    return !structure.leaving.cells.has(index(hex));
  });
  const loaded = loading({ stations, structure }).length > 0;
  const missing = {
    belt: armed ? 'no_side' : 'no_arm',
    pallet: loaded ? 'no_slot' : 'no_arm',
  } as const;

  return {
    answered: floor,
    spots: { belt, pallet },
    none: {
      arm: null,
      belt: belt.length ? null : missing.belt,
      pallet: pallet.length ? null : missing.pallet,
    },
  };
};

export { useSpots };
