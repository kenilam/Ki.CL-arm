import { useEffect, useState } from 'react';

import type { Outbound, consoles } from 'arm/hub';

type Layouts = Extract<Outbound, { type: 'layouts' }>;

// The floor as the hub last laid it out, and how many floors it has built, so a new one can be told from a change to this one.
const useLayoutContext = (hub: consoles.Console) => {
  const [built, setBuilt] = useState(0);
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
      if (message.type === 'built') {
        setBuilt((count) => {
          return count + 1;
        });

        return;
      }

      if (message.type !== 'layouts') {
        return;
      }

      setStations(message.stations);
      setLines(message.lines);
      setBounds(message.bounds);
      setStructure(message.structure);
    });
  }, [hub]);

  return { bounds, built, lines, stations, structure };
};

export { useLayoutContext };
