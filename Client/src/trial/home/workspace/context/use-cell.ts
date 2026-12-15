import { useCallback, useMemo, useRef } from 'react';

import type { Cell } from 'arm/trial/home/spec';

/** The running cell, which each run attaches here, so the panel outlives the runs. */
const useCell = () => {
  const cell = useRef<Cell | null>(null);

  const attach = useCallback((next: Cell | null) => {
    cell.current = next;
  }, []);

  return useMemo(() => {
    return { attach, cell };
  }, [attach]);
};

export { useCell };
