import { useEffect, useState } from 'react';

import type { Outbound, consoles } from 'arm/hub';

type Layouts = Extract<Outbound, { type: 'layouts' }>;

const useLayoutContext = (hub: consoles.Console) => {
  const [stations, setStations] = useState<Layouts['stations']>([]);
  const [lines, setLines] = useState<Layouts['lines']>([]);
  const [bounds, setBounds] = useState<Layouts['bounds']>({
    min: { x: 0, z: 0 },
    max: { x: 0, z: 0 },
  });
  const [structure, setStructure] = useState<Layouts['structure']>({
    cells: [],
    lines: [],
    leaving: { cells: new Set(), lines: new Set() },
  });

  useEffect(() => {
    return hub.listen((message) => {
      if (message.type !== 'layouts') {
        return;
      }

      setStations(message.stations);
      setLines(message.lines);
      setBounds(message.bounds);
      setStructure(message.structure);
    });
  }, [hub]);

  return { bounds, lines, stations, structure };
};

export { useLayoutContext };
