import type { consoles } from 'arm/hub';

import { useHoldContext } from './hold-context';
import { useLooseContext } from './loose-context';
import { usePicturesContext } from './pictures-context';
import { usePlayContext } from './play-context';
import { useRefusalsContext } from './refusals-context';
import { useRidersContext } from './riders-context';
import { useStatsContext } from './stats-context';
import { useTroublesContext } from './troubles-context';
import { useViewContext } from './view-context';

// The slices that take nothing but the hub and go into the value as they are.
const useHub = (hub: consoles.Console) => {
  return {
    ...useHoldContext(hub),
    ...useLooseContext(hub),
    ...usePicturesContext(),
    ...usePlayContext(hub),
    ...useRefusalsContext(hub),
    ...useRidersContext(hub),
    ...useStatsContext(hub),
    ...useTroublesContext(hub),
    ...useViewContext(hub),
  };
};

export { useHub };
