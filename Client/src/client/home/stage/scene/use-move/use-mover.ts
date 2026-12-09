import { useRef } from 'react';

import type { Kind } from 'arm/client/home/kinds';

import { useSceneContext } from 'arm/client/home/stage/scene/context';

import { MOVERS } from './movers';

// What's pressed, as its mover finds it on the floor the hub last answered, and where it is while it's held.
const useMover = ({ id, kind }: { id: string; kind: Kind }) => {
  const { answered, arms, cells, moving, riders } = useSceneContext();
  const mover = useRef<ReturnType<(typeof MOVERS)[Kind]> | null>(null);

  return {
    press: () => {
      mover.current = MOVERS[kind]({
        cells: cells.current,
        floor: { ...answered, arms: arms.current },
        id,
        riders: riders.current,
      });

      return mover.current;
    },
    held: () => {
      const now = moving.current;
      const mine = now?.kind === kind && now.id === id && now.state === 'held';

      return mine && mover.current
        ? { at: now.at, find: mover.current.find, press: now.press }
        : null;
    },
  };
};

export { useMover };
