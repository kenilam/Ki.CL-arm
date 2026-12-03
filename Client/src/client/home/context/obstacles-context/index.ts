import { useEffect, useState } from 'react';

import type { Box } from 'arm/protocol';
import type { useConsoleContext } from 'arm/client/home/context/console-context';

// The obstacles as the hub last applied them; they change only when one is placed or moved, so state.
const useObstaclesContext = ({
  hub,
}: Pick<ReturnType<typeof useConsoleContext>, 'hub'>) => {
  const [obstacles, setObstacles] = useState<Box[]>([]);

  useEffect(() => {
    return hub?.listen((message) => {
      if (message.type !== 'obstacles') {
        return;
      }

      setObstacles(message.boxes);
    });
  }, [hub]);

  return { obstacles };
};

export { useObstaclesContext };
