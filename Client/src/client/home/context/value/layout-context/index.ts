import { useEffect, useState } from 'react';

import type { Outbound, consoles } from 'arm/hub';

type Layouts = Extract<Outbound, { type: 'layouts' }>;

const useLayoutContext = (hub: consoles.Console) => {
  const [stations, setStations] = useState<Layouts['stations']>([]);
  const [lines, setLines] = useState<Layouts['lines']>([]);

  useEffect(() => {
    return hub.listen((message) => {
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
