import { useCallback, useMemo, useState } from 'react';

import type { Preset, Setup } from 'arm/trial/home/spec';

import type { useCell } from './use-cell';
import type { useRun } from './use-run';

const usePending = ({
  cell,
  proceed,
}: Pick<ReturnType<typeof useCell>, 'cell'> &
  Pick<ReturnType<typeof useRun>, 'proceed'>) => {
  const [pending, setPending] = useState<Preset | Setup | null>(null);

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

export { usePending };
