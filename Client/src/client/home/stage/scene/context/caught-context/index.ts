import { useCallback, useState } from 'react';

type Caught = { spot: object; points: [number, number, number][] } | null;

// The outline of the spot a dragged thing would land on (D117, D121, D125), set again only when the spot changes.
const useCaughtContext = () => {
  const [caught, setCaught] = useState<Caught>(null);

  return {
    caught,
    show: useCallback((next: Caught) => {
      setCaught((previous) => {
        return previous?.spot === next?.spot ? previous : next;
      });
    }, []),
  };
};

export { useCaughtContext };
