import type { Box } from 'arm/protocol';

import type { useObstaclesContext } from './obstacles-context';
import type { useSetupContext } from './setup-context';

// Any change to the obstacles makes a preset the draft.
const useChanges = ({
  obstacles,
  block,
  edit,
}: ReturnType<typeof useObstaclesContext> &
  Pick<ReturnType<typeof useSetupContext>, 'edit'>) => {
  const change = (boxes: Box[]) => {
    block(boxes);
    edit();
  };

  return {
    place: (box: Box) => {
      const known = obstacles.some(({ id }) => {
        return id === box.id;
      });

      change(
        known
          ? obstacles.map((one) => {
              return one.id === box.id ? box : one;
            })
          : [...obstacles, box]
      );
    },
    remove: ({ id }: Pick<Box, 'id'>) => {
      change(
        obstacles.filter((one) => {
          return one.id !== id;
        })
      );
    },
  };
};

export { useChanges };
