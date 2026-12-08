import { useEffect, useMemo, useState } from 'react';

import { index } from 'arm/grid/hex';
import type { consoles } from 'arm/hub';

import { answered } from './answered';
import { belts, loading, slots } from './apply';
import { UNANSWERED } from './constants';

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
    return belts({ lines, obstacles, stations, structure });
  }, [lines, obstacles, stations, structure]);
  const pallet = useMemo(() => {
    return slots({ stations, structure, targets });
  }, [stations, structure, targets]);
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
