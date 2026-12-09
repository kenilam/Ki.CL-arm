import { useCallback, useRef, useState } from 'react';

import type { pile } from 'arm/client/home/context';

// How long the reason shows (D164).
const SAID = 2000;

type Stays = {
  id: string;
  why: NonNullable<ReturnType<typeof pile.locked>> | 'carrying';
};

type Said = Stays & { since: number; open: boolean; placed: boolean };

// Why something dragged on the floor stays where it is, said for a moment over what keeps it there (D164). The hint's anchor is placed every frame by that pallet or arm in the scene, so a ref, and the hint opens once it's placed, so it fades in where it points; closing, it keeps its words while it fades.
const useStaysContext = () => {
  const [stays, setStays] = useState<Said | null>(null);
  const anchor = useRef<HTMLElement | null>(null);

  return {
    anchor,
    stays,
    placed: useCallback((since: number) => {
      setStays((previous) => {
        return previous?.since === since && !previous.placed
          ? { ...previous, placed: true }
          : previous;
      });
    }, []),
    say: useCallback((said: Stays) => {
      const since = performance.now();

      setStays((previous) => {
        return {
          ...said,
          since,
          open: true,
          placed: previous?.id === said.id && previous.placed,
        };
      });
      setTimeout(() => {
        setStays((previous) => {
          return previous?.since === since
            ? { ...previous, open: false }
            : previous;
        });
      }, SAID);
    }, []),
  };
};

export { useStaysContext };
export type { Stays };
