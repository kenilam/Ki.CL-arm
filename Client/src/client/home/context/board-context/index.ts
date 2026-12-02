import { useEffect, useState } from 'react';

import type { Target } from 'arm/hub';
import type { useConsoleContext } from 'arm/client/home/context/console-context';

const useBoardContext = ({
  hub,
}: Pick<ReturnType<typeof useConsoleContext>, 'hub'>) => {
  const [targets, setTargets] = useState<Target[]>([]);

  useEffect(() => {
    return hub?.listen((message) => {
      if (message.type !== 'board') {
        return;
      }

      setTargets(message.targets);
    });
  }, [hub]);

  return { targets };
};

export { useBoardContext };
