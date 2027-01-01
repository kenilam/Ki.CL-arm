import { useSyncExternalStore } from 'react';

import { useTranslation } from 'design/hooks';

import { PRESETS } from 'arm/presets';

import { type Line, type Run, useHomeContext } from 'arm/client/home/context';

import { useMatch } from 'arm/client/home/panel/log/use-match';

// A past run's lines that show, and what sums it up: the preset it started from, when, and the worst level any of its lines had. A preset saved and since removed keeps the name it had then (D143).
const WORST = ['error', 'warning', 'info', 'confirm'] satisfies Line['level'][];

const useRun = ({ id }: Pick<Run, 'id'>) => {
  const { i18n, t } = useTranslation('arm');
  const { log } = useHomeContext();
  const { match } = useMatch();
  const run = useSyncExternalStore(log.subscribe, log.read).past.find((one) => {
    return one.id === id;
  });
  const lines = run ? match(run.lines) : [];

  if (!run || !lines.length) {
    return null;
  }

  const shipped = PRESETS.find((one) => {
    return one.id === run.from.preset;
  });
  const name = shipped
    ? t('preset', { context: shipped.id })
    : (run.from.name ?? t('run_removed'));

  return {
    at: new Date(run.at),
    level: run.lines.reduce<Line['level']>((worst, { level }) => {
      return WORST.indexOf(level) < WORST.indexOf(worst) ? level : worst;
    }, 'confirm'),
    lines,
    version: t('version', { context: run.from.policy ? 'ai' : 'rules' }),
    name: run.from.changed ? t('run_changed', { name }) : name,
    date: new Date(run.at).toLocaleDateString(i18n.language, {
      dateStyle: 'medium',
    }),
    time: new Date(run.at).toLocaleTimeString(i18n.language, {
      timeStyle: 'short',
    }),
  };
};

export { useRun };
