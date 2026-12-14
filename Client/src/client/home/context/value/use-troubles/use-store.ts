import { useRef, useState } from 'react';

import type { Trouble, Troubles } from './types';

// Only the floor's badges and the gripper lights read it, so they subscribe instead of every part rendering on each change. A state waits, by arm, for the note that words it.
const useStore = () => {
  const troubles = useRef(new Map<string, Troubles>());
  const opening = useRef(new Map<string, string>());
  const [listeners] = useState(() => {
    return new Set<() => void>();
  });

  const [store] = useState(() => {
    const tell = () => {
      listeners.forEach((listener) => {
        listener();
      });
    };
    const change = (arm: string, changed: (was: Troubles) => Troubles) => {
      troubles.current = new Map(troubles.current).set(
        arm,
        changed(troubles.current.get(arm) ?? { states: new Map(), moments: [] })
      );
      tell();
    };

    return {
      change,
      clear: () => {
        troubles.current = new Map();
        opening.current.clear();
        tell();
      },
      opening,
      settle: (arm: string) => {
        change(arm, ({ states }) => {
          return { states, moments: [] };
        });
      },
      state: (arm: string, id: string, trouble?: Trouble) => {
        change(arm, ({ moments, states }) => {
          const next = new Map(states);

          if (trouble) {
            next.set(id, trouble);
          } else {
            next.delete(id);
          }

          return { moments, states: next };
        });
      },
      troubles: {
        read: () => {
          return troubles.current;
        },
        subscribe: (listener: () => void) => {
          listeners.add(listener);

          return () => {
            listeners.delete(listener);
          };
        },
      },
    };
  });

  return store;
};

export { useStore };
