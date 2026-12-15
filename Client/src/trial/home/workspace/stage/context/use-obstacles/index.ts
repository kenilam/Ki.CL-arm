import { useMemo, useRef, useState } from 'react';

import type {
  Point,
  Shape,
  Solid,
  useWorkspaceContext,
} from 'arm/trial/home/workspace/context';

import type { useKnowledge } from 'arm/trial/home/workspace/stage/context/use-knowledge';

import { shifted } from './shifted';

const useObstacles = ({
  applied,
  edit,
  note,
  placed,
  removed,
}: Pick<ReturnType<typeof useWorkspaceContext>, 'applied' | 'edit' | 'note'> &
  Pick<ReturnType<typeof useKnowledge>, 'placed' | 'removed'>) => {
  const obstacles = useRef(applied.obstacles);
  const asked = useRef<Shape[]>([]);
  const moving = useRef<{ id: string; by: Point; at: number } | null>(null);
  const [standing, setStanding] = useState(() => {
    return applied.obstacles.map(({ id }) => {
      return id;
    });
  });

  const write = useMemo(() => {
    return {
      /**
       * Moves an obstacle by `by`. The arm is told where it now stands, and
       * checks its way again, so it never moves into one the operator placed.
       */
      move: (id: string, by: Point) => {
        obstacles.current = obstacles.current.map((solid) => {
          return solid.id === id ? shifted({ by, solid }) : solid;
        });

        edit(obstacles.current);
        placed(id);
        moving.current = { id, by, at: performance.now() };
      },
      place: (solid: Solid) => {
        note({ context: 'added', values: { id: solid.id } }, 'info');
        obstacles.current = [...obstacles.current, solid];
        edit(obstacles.current);
        placed(solid.id);
        setStanding((ids) => {
          return [...ids, solid.id];
        });
      },
      withdraw: (id: string) => {
        note({ context: 'removed', values: { id } }, 'info');
        obstacles.current = obstacles.current.filter((solid) => {
          return solid.id !== id;
        });
        edit(obstacles.current);
        removed(id);
        setStanding((ids) => {
          return ids.filter((each) => {
            return each !== id;
          });
        });
      },
      ask: (shape: Shape) => {
        asked.current.push(shape);
      },
    };
  }, [edit, note, placed, removed]);

  return useMemo(() => {
    return { asked, moving, obstacles, standing, ...write };
  }, [standing, write]);
};

export { useObstacles };
