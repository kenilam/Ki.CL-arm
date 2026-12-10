import { useEffect, useRef, useState } from 'react';

import type { consoles } from 'arm/hub';
import type { Obstacle } from 'arm/protocol';

// The obstacles as the hub last applied them (D68): it keeps any that can't stand where it was. Each list sent is numbered, and the hub's report names the newest it has heard, so the page knows when what it holds includes its own last change (D154).
const useObstaclesContext = (hub: consoles.Console) => {
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [unanswered, setUnanswered] = useState(false);
  const sent = useRef(0);

  useEffect(() => {
    return hub.listen((message) => {
      if (message.type !== 'obstacles') {
        return;
      }

      setObstacles(message.boxes);
      setUnanswered(message.list !== sent.current);
    });
  }, [hub]);

  return {
    obstacles,
    unanswered,
    block: (boxes: Obstacle[]) => {
      sent.current += 1;
      hub.send({ type: 'block', list: sent.current, boxes, moved: true });
      setUnanswered(true);
    },
  };
};

export { useObstaclesContext };
