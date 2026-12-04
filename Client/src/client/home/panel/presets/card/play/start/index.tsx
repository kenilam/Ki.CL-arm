import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button, CardAction } from 'design/components';
import { useTranslation } from 'design/hooks';
import { useNavigate } from 'design/router';

import { usePresetContext } from 'arm/client/home/panel/presets/context';

const Start: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const navigate = useNavigate();
  const { preset } = usePresetContext();

  return (
    <CardAction>
      <Button
        aria-label={t('preset_play')}
        onClick={() => {
          navigate(`../${preset.id}`);
        }}
        size='small'
        variant='secondary'
      >
        <Tb.TbPlayerPlay aria-hidden />
      </Button>
    </CardAction>
  );
};

export { Start };
