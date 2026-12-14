import type { consoles } from 'arm/hub';

import { useHold } from './use-hold';
import { useLoose } from './use-loose';
import { usePictures } from './use-pictures';
import { usePlay } from './use-play';
import { useRefusals } from './use-refusals';
import { useRiders } from './use-riders';
import { useStats } from './use-stats';
import { useTroubles } from './use-troubles';
import { useView } from './use-view';

// The slices that take nothing but the hub and go into the value as they are.
const useHub = (hub: consoles.Console) => {
  return {
    ...useHold(hub),
    ...useLoose(hub),
    ...usePictures(),
    ...usePlay(hub),
    ...useRefusals(hub),
    ...useRiders(hub),
    ...useStats(hub),
    ...useTroubles(hub),
    ...useView(hub),
  };
};

export { useHub };
