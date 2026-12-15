import { useCallback, useMemo, useState } from 'react';

// Context
import type {
  useCellContext,
  useRunContext,
} from 'arm/trial/home/workspace/context';

// Spec
import type { Preset, Setup } from 'arm/trial/home/spec';

/** The setup waiting on the operator to confirm starting over while the arm works. */
const usePendingContext = ({
  cell,
  proceed,
}: Pick<ReturnType<typeof useCellContext>, 'cell'> &
  Pick<ReturnType<typeof useRunContext>, 'proceed'>) => {
  const [pending, setPending] = useState<Preset | Setup | null>(null);

  /** Builds the cell again from `setup`; while the arm is working, asks first. */
  const start = useCallback(
    (setup: Preset | Setup) => {
      if (cell.current?.busy()) {
        setPending(setup);

        return;
      }

      proceed(setup);
    },
    [cell, proceed]
  );

  const cancel = useCallback(() => {
    setPending(null);
  }, []);

  return useMemo(() => {
    return { cancel, pending, start };
  }, [cancel, pending, start]);
};

export { usePendingContext };
