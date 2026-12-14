import type { Obstacle } from 'arm/protocol';

import type { useEdits } from './use-edits';
import type { useObstacles } from './use-obstacles';
import type { useSetup } from './use-setup';

// Any change to what's on the floor makes it the draft.
const useChanges = ({
  obstacles,
  block,
  queue,
  edit,
}: ReturnType<typeof useObstacles> &
  ReturnType<typeof useEdits> &
  Pick<ReturnType<typeof useSetup>, 'edit'>) => {
  const update = (boxes: Obstacle[]) => {
    block(boxes);
    edit();
  };

  return {
    place: (box: Obstacle) => {
      const known = obstacles.some(({ id }) => {
        return id === box.id;
      });

      update(
        known
          ? obstacles.map((one) => {
              return one.id === box.id ? box : one;
            })
          : [...obstacles, box]
      );
    },
    remove: ({ id }: Pick<Obstacle, 'id'>) => {
      update(
        obstacles.filter((one) => {
          return one.id !== id;
        })
      );
    },
    change: (one: Parameters<typeof queue>[0]) => {
      edit();

      return queue(one);
    },
  };
};

export { useChanges };
