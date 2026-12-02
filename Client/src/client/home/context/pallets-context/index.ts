import { useEffect, useState } from 'react';

import type { Vector } from 'arm/grid/layout';
import type { useConsoleContext } from 'arm/client/home/context/console-context';

// The pallets each station set down for itself where its line ends, by arm id.
const usePalletsContext = ({
  hub,
}: Pick<ReturnType<typeof useConsoleContext>, 'hub'>) => {
  const [extras, setExtras] = useState<Record<string, Vector[]>>({});

  useEffect(() => {
    return hub?.listen((message) => {
      if (message.type !== 'event' || message.event.type !== 'pallet') {
        return;
      }

      const { arm, event } = message;

      setExtras((current) => {
        return { ...current, [arm]: [...(current[arm] ?? []), event.at] };
      });
    });
  }, [hub]);

  return { extras };
};

export { usePalletsContext };
