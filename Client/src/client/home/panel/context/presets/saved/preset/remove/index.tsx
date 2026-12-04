import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

import { usePresetContext } from 'arm/client/home/panel/context/presets/context';

const Remove: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { name, preset, saved } = usePresetContext();

  return (
    <Button
      aria-label={t('preset_remove', { name })}
      level='error'
      onClick={() => {
        saved.discard(preset.id);
      }}
      size='small'
      variant='tertiary'
    >
      <Tb.TbTrash aria-hidden />
    </Button>
  );
};

export { Remove };
