import { useCallback, useMemo } from 'react';

import { useTranslation } from 'design/hooks';

import type { useApplied } from 'arm/trial/home/workspace/context/use-applied';
import type { useLog } from 'arm/trial/home/workspace/context/use-log';

import { PRESETS } from 'arm/trial/home/presets';
import { useSaved } from './use-saved';

import type { Setup } from 'arm/trial/home/spec';

const usePresets = ({
  apply,
  forget,
  note,
}: Pick<ReturnType<typeof useApplied>, 'apply' | 'forget'> &
  Pick<ReturnType<typeof useLog>, 'note'>) => {
  const { t } = useTranslation('arm', { keyPrefix: 'trial' });
  const { discard: drop, save: keep, saved } = useSaved();

  // A removed preset can't stay the active one.
  const discard = useCallback(
    (id: string) => {
      drop(id);
      forget(id);
    },
    [drop, forget]
  );

  const next = t('preset', { context: 'saved', number: saved.length + 1 });

  // The running cell is what was saved, so the new preset is the active one.
  const save = useCallback(
    (setup: Setup, name?: string) => {
      const id = `saved-${Date.now()}`;
      const preset = { ...setup, id, name: name?.trim() || next };

      keep(preset);
      apply(preset, id);
      note({ context: 'saved', values: { name: preset.name } }, 'info');
    },
    [apply, keep, next, note]
  );

  return useMemo(() => {
    return { discard, next, presets: [...PRESETS, ...saved], save };
  }, [discard, next, saved, save]);
};

export { usePresets };
