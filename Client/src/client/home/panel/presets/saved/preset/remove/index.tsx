import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

import { usePresetContext } from 'arm/client/home/panel/presets/context';

const Remove: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { edit, name, playing, preset, saved } = usePresetContext();

  return (
    <Button
      aria-label={t('preset_remove', { name })}
      level='error'
      // Removing the preset that plays keeps its floor as the draft, so it can still be saved.
      onClick={() => {
        saved.discard(preset);

        return playing ? edit() : null;
      }}
      size='small'
      variant='tertiary'
    >
      <Tb.TbTrash aria-hidden />
    </Button>
  );
};

export { Remove };
