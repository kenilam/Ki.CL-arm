import { useEffect, useState } from 'react';

import type { Box } from 'arm/protocol';
import type { useConsoleContext } from 'arm/client/home/context/console-context';
import type { useSetupContext } from 'arm/client/home/context/setup-context';

// The obstacles as the hub last applied them, and the intents that move and remove one (D68): the hub keeps any that can't stand where it was. Either intent changes the floor, so a preset becomes the draft.
const useObstaclesContext = ({
  hub,
  edit,
}: Pick<ReturnType<typeof useConsoleContext>, 'hub'> &
  Pick<ReturnType<typeof useSetupContext>, 'edit'>) => {
  const [obstacles, setObstacles] = useState<Box[]>([]);
  const send = (boxes: Box[]) => {
    hub.send({ type: 'block', boxes, moved: true });
    edit();
  };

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
    },
  };
};

export { useObstaclesContext };
