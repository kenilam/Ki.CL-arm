import type { Obstacle } from 'arm/protocol';

import type { useEditsContext } from './edits-context';
import type { useObstaclesContext } from './obstacles-context';
import type { useSetupContext } from './setup-context';

// Any change to what's on the floor makes it the draft.
const useChanges = ({
  obstacles,
  block,
  change: send,
  edit,
}: ReturnType<typeof useObstaclesContext> &
  ReturnType<typeof useEditsContext> &
  Pick<ReturnType<typeof useSetupContext>, 'edit'>) => {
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
    change: (one: Parameters<typeof send>[0]) => {
      edit();

      return send(one);
    },
  };
};

export { useChanges };
