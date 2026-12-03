import { useEffect, useState } from 'react';

import type { Box } from 'arm/protocol';
import type { useConsoleContext } from 'arm/client/home/context/console-context';

// The obstacles as the hub last applied them, the intents that move and remove one (D68), and how far each has been turned: the hub keeps any that can't stand where it was.
const useObstaclesContext = ({
  hub,
}: Pick<ReturnType<typeof useConsoleContext>, 'hub'>) => {
  const [obstacles, setObstacles] = useState<Box[]>([]);
  // How many quarter turns each obstacle has had since it was added, kept only on the page: the hub sees the turned box.
  const [turns, setTurns] = useState<Record<string, number>>({});
  const send = (boxes: Box[]) => {
    hub?.send({ type: 'block', boxes, moved: true });
  };

  useEffect(() => {
    return hub?.listen((message) => {
      if (message.type !== 'obstacles') {
        return;
      }

      setObstacles(message.boxes);
    });
  }, [hub]);

  return {
    obstacles,
    // Puts `box` on the floor in place of the one with its id, or as a new one.
    place: (box: Box) => {
      const known = obstacles.some(({ id }) => {
        return id === box.id;
      });

      send(
        known
          ? obstacles.map((one) => {
              return one.id === box.id ? box : one;
            })
          : [...obstacles, box]
      );
    },
    remove: ({ id }: Pick<Box, 'id'>) => {
      send(
        obstacles.filter((one) => {
          return one.id !== id;
        })
      );
      setTurns(({ [id]: _, ...rest }) => {
        return rest;
      });
    },
    turns,
    // Counts one more quarter turn. The count keeps going past four, so the icon can keep turning the same way.
    turn: ({ id }: Pick<Box, 'id'>) => {
      setTurns((all) => {
        return { ...all, [id]: (all[id] ?? 0) + 1 };
      });
    },
  };
};

export { useObstaclesContext };
