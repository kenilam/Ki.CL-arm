import { useCallback, useState } from 'react';

import { FLASH } from 'arm/client/home/stage/scene/constants';

type Flashed = { id: string; since: number } | null;

// What was moved and refused, outlined red for a moment (D121), as a control flashes when its change is refused (D116).
const useFlashContext = () => {
  const [flashed, setFlashed] = useState<Flashed>(null);

  return {
    flashed,
    flash: useCallback((id: string) => {
      const now = { id, since: performance.now() };

      setFlashed(now);
      setTimeout(() => {
        setFlashed((previous) => {
          return previous === now ? null : previous;
        });
      }, FLASH);
    }, []),
  };
};

export { useFlashContext };
