import { useEffect, useState } from 'react';

import type { Target, consoles } from 'arm/hub';

const useBoardContext = (hub: consoles.Console) => {
  const [targets, setTargets] = useState<Target[]>([]);

  useEffect(() => {
    return hub.listen((message) => {
      if (message.type !== 'board') {
        return;
      }

      setTargets(message.targets);
    });
  }, [hub]);

  return { targets };
};

export { useBoardContext };
