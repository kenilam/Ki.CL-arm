import { useApplied } from './use-applied';
import { useCell } from './use-cell';
import { useDraft } from './use-draft';
import { useLog } from './use-log';
import { usePanel } from './use-panel';
import { usePending } from './use-pending';
import { usePresets } from './use-presets';
import { useRun } from './use-run';

const useValue = () => {
  const applied = useApplied();
  const cell = useCell();
  const log = useLog();
  const panel = usePanel();
  const draft = useDraft(applied);
  const presets = usePresets({ ...applied, ...log });
  const run = useRun({ ...applied, ...draft, ...log, ...panel });
  const pending = usePending({ ...cell, ...run });

  return {
    ...applied,
    ...cell,
    ...draft,
    ...log,
    ...panel,
    ...pending,
    ...presets,
    ...run,
  };
};

export { useValue };
