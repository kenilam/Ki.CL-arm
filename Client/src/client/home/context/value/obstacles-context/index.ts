import { useEffect, useState } from 'react';

import type { consoles } from 'arm/hub';
import type { Box } from 'arm/protocol';

// The obstacles as the hub last applied them (D68): it keeps any that can't stand where it was.
const useObstaclesContext = (hub: consoles.Console) => {
  const [obstacles, setObstacles] = useState<Box[]>([]);

  useEffect(() => {
    return hub.listen((message) => {
      if (message.type !== 'obstacles') {
        return;
      }

      setObstacles(message.boxes);
    });
  }, [hub]);

  return {
    obstacles,
    block: (boxes: Box[]) => {
      hub.send({ type: 'block', boxes, moved: true });
    },
  };
};

export { useObstaclesContext };
