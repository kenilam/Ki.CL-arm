import { useMemo, useRef } from 'react';

import {
  vision,
  type useWorkspaceContext,
} from 'arm/trial/home/workspace/context';

const useKnowledge = ({
  applied,
}: Pick<ReturnType<typeof useWorkspaceContext>, 'applied'>) => {
  const found = useRef(0);
  const known = useRef(new Set(vision(applied.obstacles)));
  const parked = useRef(new Map<string, string[]>());
  const obstructing = useRef(new Map<string, number>());
  const seeing = useRef(new Set<string>());

  const write = useMemo(() => {
    return {
      learn: (ids: string[]) => {
        const fresh = ids.filter((id) => {
          return !known.current.has(id);
        });

        fresh.forEach((id) => {
          return known.current.add(id);
        });

        if (fresh.length) {
          found.current += 1;
        }
      },
      park: (chain: string, across: string[]) => {
        parked.current.set(chain, across);
      },
      unpark: (chain: string) => {
        parked.current.delete(chain);
      },
      obstruct: (ids: string[]) => {
        ids.forEach((id) => {
          return obstructing.current.set(id, performance.now());
        });
      },
      setSeeing: (next: Set<string>) => {
        seeing.current = next;
      },
      placed: (id: string) => {
        known.current.add(id);
        found.current += 1;
      },
      removed: (id: string) => {
        known.current.delete(id);
        found.current += 1;
      },
    };
  }, []);

  return useMemo(() => {
    return { found, known, obstructing, parked, seeing, ...write };
  }, [write]);
};

export { useKnowledge };
