import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button, CardAction } from 'design/components';
import { useTranslation } from 'design/hooks';

import { usePresetContext } from 'arm/client/home/panel/presets/context';

import { useStarted } from './use-started';

const Restart: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { restart } = usePresetContext();

  return (
    <CardAction>
      <Button
        aria-label={t('preset_restart')}
        disabled={!useStarted()}
        onClick={restart}
        size='small'
        variant='secondary'
      >
        <Tb.TbRotate aria-hidden />
      </Button>
    </CardAction>
  );
};

export { Restart };
