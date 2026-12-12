import { useRef } from 'react';

import type { THREE } from 'arm/three';

import { useStationContext } from 'arm/client/home/stage/scene/stations/station/context';
import { useNotice } from 'arm/client/home/stage/scene/use-notice';
import { useSaid } from 'arm/client/home/stage/scene/use-said';

// The arm's badge sits over the anchor, as does the hint on why a drag left the arm where it is (D164).
const usePlace = () => {
  const { station } = useStationContext();
  const anchor = useRef<THREE.Group>(null);

  useNotice({ anchor, id: station.arm });
  useSaid({
    at: (said) => {
      return !!anchor.current?.getWorldPosition(said);
    },
    id: station.arm,
  });

  return anchor;
};

export { usePlace };
