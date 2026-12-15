import { useRef } from 'react';

import { useEngineContext } from 'arm/trial/home/workspace/stage/scene/engine/context';

import type { Solid } from 'arm/trial/home/workspace/context';

const useSense = () => {
  const { conductor, found, known, note, obstacles } = useEngineContext();

  const told = useRef<{
    obstacles: Solid[];
    found: number;
    known: Set<string>;
  } | null>(null);

  return (felt: Solid[]) => {
    if (
      told.current?.obstacles === obstacles.current &&
      told.current.found === found.current
    ) {
      return;
    }

    const before = told.current;
    const seen = obstacles.current.filter(({ id }) => {
      return !before?.known.has(id) && known.current.has(id);
    });

    // An obstacle the operator moved or added is known already.
    if (before && seen.length && !felt.length) {
      note(
        {
          context: 'found',
          values: {
            ids: seen
              .map(({ id }) => {
                return id;
              })
              .join(', '),
          },
        },
        'info'
      );
    }

    conductor.sense(
      obstacles.current.filter(({ id }) => {
        return known.current.has(id);
      }),
      !!before && before.obstacles !== obstacles.current
    );
    told.current = {
      obstacles: obstacles.current,
      found: found.current,
      known: new Set(known.current),
    };
  };
};

export { useSense };
