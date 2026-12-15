import { useCallback, useMemo, useRef, useState } from 'react';

import type { RapierRigidBody } from '@react-three/rapier';

import {
  stack,
  type Box,
  type useWorkspaceContext,
} from 'arm/trial/home/workspace/context';

type Body = { body: RapierRigidBody; box: Box };

const useCases = ({
  applied,
}: Pick<ReturnType<typeof useWorkspaceContext>, 'applied'>) => {
  const bodies = useRef(new Map<string, Body>());
  const [boxes, setBoxes] = useState(() => {
    return stack(applied.pile, applied.stacks);
  });

  const remove = useCallback((id: string) => {
    setBoxes((current) => {
      return current.filter((box) => {
        return box.id !== id;
      });
    });
  }, []);

  const write = useMemo(() => {
    return {
      track: (id: string, entry: Body) => {
        bodies.current.set(id, entry);

        return () => {
          bodies.current.delete(id);
        };
      },
    };
  }, []);

  return useMemo(() => {
    return { bodies, boxes, remove, ...write };
  }, [boxes, remove, write]);
};

export { useCases };
