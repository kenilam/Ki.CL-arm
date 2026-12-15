import { useCallback, useMemo, useState } from 'react';

import type { Preset, Setup, Step } from 'arm/trial/home/spec';

import type { useApplied } from './use-applied';
import type { useDraft } from './use-draft';
import type { useLog } from './use-log';
import type { usePanel } from './use-panel';

const started = (setup: Preset | Setup): Step => {
  if (!('id' in setup)) {
    return { context: 'started_manual' };
  }

  return setup.context
    ? { context: `started_${setup.context}` }
    : { context: 'started', values: { name: setup.name } };
};

const useRun = ({
  apply,
  setDraft,
  begin,
  fold,
}: Pick<ReturnType<typeof useApplied>, 'apply'> &
  Pick<ReturnType<typeof useDraft>, 'setDraft'> &
  Pick<ReturnType<typeof useLog>, 'begin'> &
  Pick<ReturnType<typeof usePanel>, 'fold'>) => {
  // Counts runs; the cell is built again whenever it goes up.
  const [run, setRun] = useState(0);

  const proceed = useCallback(
    (setup: Preset | Setup) => {
      apply(setup, 'id' in setup ? setup.id : null);
      setDraft({ pile: setup.pile, stacks: setup.stacks });
      setRun((count) => {
        return count + 1;
      });
      begin(started(setup));
      fold();
    },
    [apply, begin, fold, setDraft]
  );

  return useMemo(() => {
    return { proceed, run };
  }, [proceed, run]);
};

export { useRun };
