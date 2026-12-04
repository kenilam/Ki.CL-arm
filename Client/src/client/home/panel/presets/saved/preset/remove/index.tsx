import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

import { usePresetContext } from 'arm/client/home/panel/presets/context';

import { useRemove } from './use-remove';

const Remove: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { name } = usePresetContext();
  const { onClick } = useRemove();

  return (
    <Button
      aria-label={t('preset_remove', { name })}
      level='error'
      onClick={onClick}
      size='small'
      variant='tertiary'
    >
      <Tb.TbTrash aria-hidden />
    </Button>
  );
};

export { Remove };
