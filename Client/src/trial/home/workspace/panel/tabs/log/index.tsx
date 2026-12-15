import React, { useEffect, useRef } from 'react';

import { Button } from 'design/components';

import * as Tb from 'react-icons/tb';

import { useTranslation } from 'design/hooks';

import { useWorkspaceContext } from 'arm/trial/home/workspace/context';

import { TABS } from 'arm/trial/home/workspace/panel/tabs/constants';

const Log: React.FunctionComponent = () => {
  const { t } = useTranslation('arm', { keyPrefix: 'trial' });
  const { setTab, tab } = useWorkspaceContext();
  const back = useRef<(typeof TABS)[number]>('preset');

  useEffect(() => {
    if (tab !== 'log') {
      back.current = tab;
    }
  }, [tab]);

  const logging = tab === 'log';

  return (
    <Button
      aria-label={t('tab', { context: 'log' })}
      aria-pressed={logging}
      onClick={() => {
        setTab(logging ? back.current : 'log');
      }}
      size='small'
      variant={logging ? 'primary' : 'secondary'}
      level='confirm'
    >
      <Tb.TbFile aria-hidden />
    </Button>
  );
};

export { Log };
