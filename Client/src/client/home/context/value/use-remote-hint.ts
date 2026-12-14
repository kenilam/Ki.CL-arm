import { useEffect, useEffectEvent, useRef, useState } from 'react';

import type { useConsole } from 'arm/client/home/context/value/use-console';
import type { useLayout } from 'arm/client/home/context/value/use-layout';
import type { usePanel } from 'arm/client/home/context/value/use-panel';

// The remote mode button's hint shows by itself, without taking the focus, while remote mode is off and a remote is free (D235): on the button in sight once the visit's first floor is drawn and the count has come, and in the panel's header each time the setup button opens the panel and the first time it opens in the visit. Any other opening or closing of the panel ends it, since the panel covers or takes away the button it points at.
const useRemoteHint = ({
  built,
  isPanelOpen,
  remote,
}: Pick<ReturnType<typeof useLayout>, 'built'> &
  Pick<ReturnType<typeof usePanel>, 'isPanelOpen'> &
  Pick<ReturnType<typeof useConsole>, 'remote'>) => {
  const [remoteHint, setRemoteHint] = useState<'corner' | 'header' | null>(
    null
  );
  const openedRef = useRef(false);
  const setupRef = useRef(false);
  const { capacity, side, wish } = remote;
  const ready = !!capacity && capacity.free > 0 && !wish && side.on === 'local';
  const arrived = built > 0 && !!capacity;

  if (remoteHint && !ready) {
    setRemoteHint(null);
  }

  const drawn = useEffectEvent(() => {
    const open = isPanelOpen();

    openedRef.current ||= open;

    if (ready) {
      setRemoteHint(open ? 'header' : 'corner');
    }
  });

  useEffect(() => {
    if (!arrived) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      drawn();
    });

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [arrived]);

  return {
    remoteHint,
    endRemoteHint: () => {
      setRemoteHint(null);
    },
    pressSetup: () => {
      setupRef.current = true;
    },
    onPanelOpenChange: (open: boolean) => {
      const shows =
        open && built > 0 && ready && (!openedRef.current || setupRef.current);

      openedRef.current ||= open;
      setupRef.current = false;
      setRemoteHint(shows ? 'header' : null);
    },
  };
};

export { useRemoteHint };
