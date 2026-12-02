import { useEffect, useState } from 'react';

import type { Outbound } from 'arm/hub';
import type { useConsoleContext } from 'arm/client/home/context/console-context';

type Layouts = Extract<Outbound, { type: 'layouts' }>;

const useLayoutContext = ({
  hub,
}: Pick<ReturnType<typeof useConsoleContext>, 'hub'>) => {
  const [stations, setStations] = useState<Layouts['stations']>([]);
  const [lines, setLines] = useState<Layouts['lines']>([]);

  useEffect(() => {
    return hub?.listen((message) => {
      if (message.type !== 'layouts') {
        return;
      }

      setStations(message.stations);
      setLines(message.lines);
    });
  }, [hub]);

  return { lines, stations };
};

export { useLayoutContext };
