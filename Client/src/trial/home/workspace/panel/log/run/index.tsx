import React from 'react';

import { Details, Text } from 'design/components';

import { useTranslation } from 'design/hooks';

import { useWorkspaceContext } from 'arm/trial/home/workspace/context';
import { type Entry } from 'arm/trial/home/spec';

import { Steps } from 'arm/trial/home/workspace/panel/log/steps';

import { time } from 'arm/trial/home/workspace/panel/log/time';

type Props = { id: Entry['run'] };

const Run: React.FunctionComponent<Props> = ({ id: run }) => {
  const { i18n, t } = useTranslation('arm', { keyPrefix: 'trial' });
  const { log } = useWorkspaceContext();
  const entries = log.filter((entry) => {
    return entry.run === run;
  });
  // Oldest last: the step that started that run. A run the page opened with wasn't started by a step.
  const first = entries[entries.length - 1];
  const name = first.start
    ? t('step', { ...first.note.values, context: first.note.context })
    : t('run', { context: 'opened' });

  return (
    <Details
      summary={
        <Text dense is='span'>
          {t('run', {
            context: 'summary',
            count: entries.length,
            name,
            time: time(first.at, i18n.language),
          })}
        </Text>
      }
    >
      <Steps run={run} />
    </Details>
  );
};

export { Run };
