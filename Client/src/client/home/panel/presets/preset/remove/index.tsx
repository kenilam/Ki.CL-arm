import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useFloorContext } from 'arm/client/home/context';
import type { Preset } from 'arm/client/home/context/setup-context/presets';

import { usePreset } from 'arm/client/home/panel/presets/preset/use-preset';

const Remove: React.FunctionComponent<Pick<Preset, 'id'>> = ({ id }) => {
  const { t } = useTranslation('arm');
  const { discard } = useFloorContext();
  const { name } = usePreset({ id });

  return (
    <Button
      aria-label={t('preset_remove', { name })}
      level='error'
      onClick={() => {
        discard(id);
      }}
      size='small'
      variant='tertiary'
    >
      <Tb.TbTrash aria-hidden />
    </Button>
  );
};

export { Remove };
